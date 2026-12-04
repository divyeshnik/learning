import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  RotateCcw,
  Shuffle,
  Zap,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { TechBadge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingState } from '../components/common/LoadingState';

const TECH_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'react', label: 'React' },
  { id: 'node', label: 'Node.js' },
];

export function QuickRevisionPage() {
  const {
    topics,
    bookmarkedSet,
    completedSet,
    loading,
    error,
    reload,
  } = useLearning();
  const { isCopied, copy } = useCopyToClipboard();

  const [techFilter, setTechFilter] = useState('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [onlyIncomplete, setOnlyIncomplete] = useState(false);
  const [currentTopicId, setCurrentTopicId] = useState(null);

  const filteredTopics = useMemo(() => {
    return topics.filter((topic) => {
      if (!topic.oneLineRevision || !topic.oneLineRevision.trim()) return false;
      if (techFilter !== 'all' && topic.sourceId !== techFilter) return false;
      if (onlyBookmarked && !bookmarkedSet.has(topic.id)) return false;
      if (onlyIncomplete && completedSet.has(topic.id)) return false;
      return true;
    });
  }, [topics, techFilter, onlyBookmarked, onlyIncomplete, bookmarkedSet, completedSet]);

  const pickRandomTopic = useCallback(
    (excludeId = null) => {
      if (filteredTopics.length === 0) {
        setCurrentTopicId(null);
        return;
      }
      if (filteredTopics.length === 1) {
        setCurrentTopicId(filteredTopics[0].id);
        return;
      }
      const candidates = excludeId
        ? filteredTopics.filter((t) => t.id !== excludeId)
        : filteredTopics;
      const pool = candidates.length > 0 ? candidates : filteredTopics;
      const randomIndex = Math.floor(Math.random() * pool.length);
      setCurrentTopicId(pool[randomIndex].id);
    },
    [filteredTopics]
  );

  // Keep a valid current topic whenever filters or dataset update
  useEffect(() => {
    if (filteredTopics.length === 0) {
      if (currentTopicId !== null) setCurrentTopicId(null);
      return;
    }
    const stillMatches = filteredTopics.some((t) => t.id === currentTopicId);
    if (!stillMatches) {
      const randomIndex = Math.floor(Math.random() * filteredTopics.length);
      setCurrentTopicId(filteredTopics[randomIndex].id);
    }
  }, [filteredTopics, currentTopicId]);

  const activeTopic = useMemo(
    () => filteredTopics.find((t) => t.id === currentTopicId) || null,
    [filteredTopics, currentTopicId]
  );

  function resetFilters() {
    setTechFilter('all');
    setOnlyBookmarked(false);
    setOnlyIncomplete(false);
  }

  if (loading) {
    return <LoadingState message="Preparing quick revision deck..." />;
  }

  if (error) {
    return (
      <EmptyState
        icon={Zap}
        title="Unable to load quick revision"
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

  const copied = activeTopic ? isCopied(`quick-${activeTopic.id}`) : false;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-zinc-100">
          Quick Revision
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
          Focused one-line summaries for rapid recall.
        </p>
      </div>

      {/* Filters Bar */}
      <section
        aria-label="Quick revision filters"
        className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-900/80"
      >
        {/* All / React / Node.js */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-zinc-950">
          {TECH_FILTERS.map((tab) => {
            const active = techFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTechFilter(tab.id)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Bookmarked & Incomplete filters */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={onlyBookmarked}
            onClick={() => setOnlyBookmarked((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              onlyBookmarked
                ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:border-zinc-700'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span>Bookmarked topics</span>
          </button>

          <button
            type="button"
            aria-pressed={onlyIncomplete}
            onClick={() => setOnlyIncomplete((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              onlyIncomplete
                ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:border-zinc-700'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Incomplete topics</span>
          </button>
        </div>
      </section>

      {/* Focused Revision Card — shows ONLY Topic name, Technology, One-line revision, Copy button, Next random topic */}
      {!activeTopic ? (
        <EmptyState
          icon={Zap}
          title="No matching revision topics"
          description="Adjust your technology, bookmarked, or incomplete filters to load topics into quick revision."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset Filters</span>
            </button>
          }
        />
      ) : (
        <section
          aria-live="polite"
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/90"
        >
          <div className="flex items-center justify-between gap-3">
            <TechBadge
              technology={activeTopic.sectionTechnology || activeTopic.technology}
              sourceId={activeTopic.sourceId}
            />
            <span className="text-xs font-medium text-slate-400 dark:text-zinc-500">
              {filteredTopics.length} matching
            </span>
          </div>

          <h2 className="mt-5 text-2xl font-bold leading-snug tracking-tight text-slate-900 sm:text-3xl dark:text-zinc-100">
            {activeTopic.title}
          </h2>

          <div className="mt-6 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5 sm:p-6 dark:border-indigo-900/50 dark:bg-indigo-950/25">
            <p className="text-base font-medium leading-relaxed text-slate-900 sm:text-lg sm:leading-8 dark:text-zinc-100">
              {activeTopic.oneLineRevision}
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() =>
                copy(activeTopic.oneLineRevision, `quick-${activeTopic.id}`)
              }
              className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                copied
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => pickRandomTopic(activeTopic.id)}
              disabled={filteredTopics.length <= 1}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <Shuffle className="h-4 w-4" />
              <span>Next random topic</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
