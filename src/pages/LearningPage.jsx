import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Info,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { DifficultyBadge, TechBadge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingState } from '../components/common/LoadingState';
import { ProgressBar } from '../components/common/ProgressBar';
import { RichText } from '../components/common/RichText';
import { TopicCard } from '../components/common/TopicCard';

const TECH_TABS = [
  { id: 'all', label: 'All' },
  { id: 'react', label: 'React' },
  { id: 'node', label: 'Node.js' },
];

const LEVEL_TABS = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export function LearningPage() {
  const { phases, topics, completedSet, loading, error, reload } = useLearning();
  const [searchParams, setSearchParams] = useSearchParams();

  const techFilter = searchParams.get('tech') || 'all';
  const levelFilter = searchParams.get('level') || 'All';
  const searchQuery = searchParams.get('q') || '';

  const [collapsedPhases, setCollapsedPhases] = useState({});
  const [openNotesPhases, setOpenNotesPhases] = useState({});

  function updateFilterParam(key, value, defaultVal) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (!value || value === defaultVal) {
          next.delete(key);
        } else {
          next.set(key, value);
        }
        return next;
      },
      { replace: true }
    );
  }

  function resetFilters() {
    setSearchParams({}, { replace: true });
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const techCounts = useMemo(() => {
    return {
      all: topics.length,
      react: topics.filter((t) => t.sourceId === 'react').length,
      node: topics.filter((t) => t.sourceId === 'node').length,
    };
  }, [topics]);

  const filteredPhases = useMemo(() => {
    return phases
      .filter((phase) => techFilter === 'all' || phase.sourceId === techFilter)
      .map((phase) => {
        const matchingTopics = phase.topics.filter((topic) => {
          const matchesLevel =
            levelFilter === 'All' || topic.difficulty === levelFilter;
          const matchesQuery =
            !normalizedQuery || topic.searchText.includes(normalizedQuery);
          return matchesLevel && matchesQuery;
        });

        return {
          ...phase,
          matchingTopics,
        };
      })
      .filter((phase) => phase.matchingTopics.length > 0);
  }, [phases, techFilter, levelFilter, normalizedQuery]);

  const totalMatchingTopics = useMemo(
    () => filteredPhases.reduce((sum, phase) => sum + phase.matchingTopics.length, 0),
    [filteredPhases]
  );

  function togglePhase(phaseId) {
    setCollapsedPhases((prev) => ({
      ...prev,
      [phaseId]: !prev[phaseId],
    }));
  }

  function togglePhaseNotes(phaseId) {
    setOpenNotesPhases((prev) => ({
      ...prev,
      [phaseId]: !prev[phaseId],
    }));
  }

  const hasActiveFilters =
    techFilter !== 'all' || levelFilter !== 'All' || normalizedQuery.length > 0;

  if (loading) {
    return <LoadingState message="Loading React and Node.js phases..." />;
  }

  if (error) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Unable to load topics"
        description={error}
        action={
          <button
            type="button"
            onClick={reload}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Try Again
          </button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-zinc-100">
          Learning Library
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
          Phase-wise structured curriculum across React and Node.js.
        </p>
      </div>

      {/* Filters & Instant Search */}
      <section
        aria-label="Filter and search topics"
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 dark:border-zinc-800 dark:bg-zinc-900/80"
      >
        {/* Search Box */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
          <input
            type="text"
            inputMode="search"
            value={searchQuery}
            onChange={(e) => updateFilterParam('q', e.target.value, '')}
            placeholder="Instant search by topic title, concept, key points, or technology..."
            aria-label="Search topics"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-indigo-500 dark:focus:bg-zinc-900"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => updateFilterParam('q', '', '')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Technology & Difficulty Controls */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Tech filter */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-zinc-950">
            {TECH_TABS.map((tab) => {
              const active = techFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => updateFilterParam('tech', tab.id, 'all')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                      active
                        ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-300'
                        : 'bg-slate-200/70 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400'
                    }`}
                  >
                    {techCounts[tab.id]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Difficulty filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            {LEVEL_TABS.map((level) => {
              const active = levelFilter === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => updateFilterParam('level', level, 'All')}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200'
                  }`}
                >
                  {level === 'All' ? 'All Levels' : level}
                </button>
              );
            })}
          </div>
        </div>

        {/* Result summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-zinc-800/80 dark:text-zinc-400">
          <span>
            Showing <strong className="text-slate-900 dark:text-zinc-100">{totalMatchingTopics}</strong>{' '}
            {totalMatchingTopics === 1 ? 'topic' : 'topics'} across{' '}
            <strong className="text-slate-900 dark:text-zinc-100">{filteredPhases.length}</strong>{' '}
            {filteredPhases.length === 1 ? 'phase' : 'phases'}
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset filters</span>
            </button>
          )}
        </div>
      </section>

      {/* Phase-wise Topics List */}
      {filteredPhases.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching topics found"
          description="Try clearing your search query or switching technology and difficulty filters."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset All Filters</span>
            </button>
          }
        />
      ) : (
        <div className="space-y-5">
          {filteredPhases.map((phase) => {
            const isCollapsed = Boolean(collapsedPhases[phase.id]);
            const notesOpen = Boolean(openNotesPhases[phase.id]);
            const completedInPhase = phase.matchingTopics.filter((t) =>
              completedSet.has(t.id)
            ).length;

            return (
              <section
                key={phase.id}
                aria-label={phase.title}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70"
              >
                <button
                  type="button"
                  onClick={() => togglePhase(phase.id)}
                  aria-expanded={!isCollapsed}
                  className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-zinc-800/40"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <TechBadge
                        technology={phase.sectionTechnology || phase.technology}
                        sourceId={phase.sourceId}
                      />
                      <DifficultyBadge difficulty={phase.difficulty} />
                      <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                        {phase.matchingTopics.length}{' '}
                        {phase.matchingTopics.length === 1 ? 'topic' : 'topics'}
                      </span>
                    </div>

                    <h2 className="mt-2 text-base font-bold tracking-tight text-slate-900 sm:text-lg dark:text-zinc-100">
                      {phase.title}
                    </h2>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-zinc-400">
                      {phase.subtitle}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3 pt-1">
                    <div className="hidden w-28 sm:block">
                      <div className="mb-1 flex justify-end text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                        {completedInPhase}/{phase.matchingTopics.length} done
                      </div>
                      <ProgressBar
                        value={completedInPhase}
                        max={phase.matchingTopics.length}
                        heightClass="h-1.5"
                        colorClass={
                          phase.sourceId === 'react'
                            ? 'bg-sky-500'
                            : 'bg-emerald-500'
                        }
                      />
                    </div>
                    <span className="rounded-lg p-1 text-slate-400 dark:text-zinc-500">
                      {isCollapsed ? (
                        <ChevronRight className="h-5 w-5" />
                      ) : (
                        <ChevronDown className="h-5 w-5" />
                      )}
                    </span>
                  </div>
                </button>

                {!isCollapsed && (
                  <div className="border-t border-slate-100 bg-slate-50/50 p-4 sm:p-5 dark:border-zinc-800/80 dark:bg-zinc-950/30">
                    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                      {phase.matchingTopics.map((topic) => (
                        <TopicCard key={topic.id} topic={topic} />
                      ))}
                    </div>

                    {phase.additionalNotes.length > 0 && (
                      <div className="mt-4 rounded-xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                        <button
                          type="button"
                          onClick={() => togglePhaseNotes(phase.id)}
                          aria-expanded={notesOpen}
                          className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-semibold text-slate-700 hover:text-indigo-600 dark:text-zinc-300 dark:hover:text-indigo-400"
                        >
                          <span className="inline-flex items-center gap-2">
                            <Info className="h-3.5 w-3.5 text-indigo-500" />
                            <span>
                              Phase Notes & Official References ({phase.additionalNotes.length})
                            </span>
                          </span>
                          {notesOpen ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </button>

                        {notesOpen && (
                          <ul className="space-y-2 border-t border-slate-100 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-zinc-800 dark:text-zinc-400">
                            {phase.additionalNotes.map((note, idx) => (
                              <li key={idx} className="flex gap-2">
                                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-indigo-400" />
                                <RichText text={note} />
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
