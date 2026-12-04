import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Atom,
  BookOpen,
  Bookmark,
  CheckCircle2,
  Clock,
  Layers,
  Server,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { DifficultyBadge, TechBadge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingState } from '../components/common/LoadingState';
import { ProgressBar } from '../components/common/ProgressBar';
import { TopicCard } from '../components/common/TopicCard';

function formatRelativeTime(timestamp) {
  if (!timestamp) return null;
  const diffSeconds = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSeconds < 60) return 'Just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

export function DashboardPage() {
  const { loading, error, reload, stats, recentlyViewedTopics, continueTopic } =
    useLearning();

  if (loading) {
    return <LoadingState message="Loading your curriculum dashboard..." />;
  }

  if (error) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Unable to load learning content"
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

  const continueBadgeText = {
    resume: 'Continue Learning',
    next: 'Recommended Next',
    start: 'Start Here',
    review: 'All Complete — Review',
  }[continueTopic?.mode || 'start'];

  const recentPreview = recentlyViewedTopics.slice(0, 6);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-zinc-100">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            Track your progress across React and Node.js learning phases.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/revision"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            <span>Quick Revision</span>
          </Link>
          <Link
            to="/learn"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-500"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Explore Topics</span>
          </Link>
        </div>
      </div>

      {/* Key Metrics */}
      <section aria-label="Learning statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Total Topics
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Layers className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
            {stats.totalCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
            {stats.reactPhasesCount + stats.nodePhasesCount} phases total ·{' '}
            {stats.bookmarksCount} bookmarked
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              React Topics
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400">
              <Atom className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <p className="text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
              {stats.reactCount}
            </p>
            <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">
              {stats.reactProgressPercent}%
            </span>
          </div>
          <div className="mt-2.5">
            <ProgressBar
              value={stats.reactCompletedCount}
              max={stats.reactCount}
              colorClass="bg-sky-500"
              heightClass="h-1.5"
              label="React progress"
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-zinc-400">
            {stats.reactCompletedCount} / {stats.reactCount} completed ({stats.reactPhasesCount} phases)
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Node.js Topics
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Server className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <p className="text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
              {stats.nodeCount}
            </p>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {stats.nodeProgressPercent}%
            </span>
          </div>
          <div className="mt-2.5">
            <ProgressBar
              value={stats.nodeCompletedCount}
              max={stats.nodeCount}
              colorClass="bg-emerald-500"
              heightClass="h-1.5"
              label="Node.js progress"
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-zinc-400">
            {stats.nodeCompletedCount} / {stats.nodeCount} completed ({stats.nodePhasesCount} phases)
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Completed Topics
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <p className="text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
              {stats.completedCount}
            </p>
            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              {stats.progressPercent}%
            </span>
          </div>
          <div className="mt-2.5">
            <ProgressBar
              value={stats.completedCount}
              max={stats.totalCount}
              heightClass="h-1.5"
              label="Overall learning progress"
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-zinc-400">
            {stats.totalCount - stats.completedCount} remaining to master
          </p>
        </div>
      </section>

      {/* Continue Learning Card */}
      {continueTopic?.topic && (
        <section aria-label="Continue learning">
          <div className="relative overflow-hidden rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/90 via-white to-sky-50/60 p-6 shadow-sm dark:border-indigo-900/60 dark:from-indigo-950/35 dark:via-zinc-900 dark:to-zinc-900">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                    <Sparkles className="h-3 w-3" />
                    <span>{continueBadgeText}</span>
                  </span>
                  <TechBadge
                    technology={
                      continueTopic.topic.sectionTechnology ||
                      continueTopic.topic.technology
                    }
                    sourceId={continueTopic.topic.sourceId}
                  />
                  <DifficultyBadge difficulty={continueTopic.topic.difficulty} />
                  <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                    Phase {continueTopic.topic.phaseNumber}
                  </span>
                </div>

                <h2 className="mt-3 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-zinc-100">
                  {continueTopic.topic.title}
                </h2>

                {continueTopic.topic.oneLineRevision && (
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
                    {continueTopic.topic.oneLineRevision}
                  </p>
                )}
              </div>

              <div className="shrink-0">
                <Link
                  to={`/topic/${continueTopic.topic.id}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500 md:w-auto"
                >
                  <span>
                    {continueTopic.mode === 'start'
                      ? 'Start Learning'
                      : 'Continue Learning'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Quick Track Navigation */}
      <section aria-label="Learning tracks" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          to="/learn?tech=react"
          className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-sky-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-sky-800"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400">
              <Atom className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 group-hover:text-sky-600 dark:text-zinc-100 dark:group-hover:text-sky-400">
                React Curriculum
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                {stats.reactPhasesCount} phases · {stats.reactCount} topics
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-sky-500" />
        </Link>

        <Link
          to="/learn?tech=node"
          className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-emerald-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-emerald-800"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Server className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 group-hover:text-emerald-600 dark:text-zinc-100 dark:group-hover:text-emerald-400">
                Node.js & Express
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                {stats.nodePhasesCount} phases · {stats.nodeCount} topics
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-500" />
        </Link>

        <Link
          to="/my-learning"
          className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-amber-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-amber-800"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <Bookmark className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 group-hover:text-amber-600 dark:text-zinc-100 dark:group-hover:text-amber-400">
                Bookmarks & Saved
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                {stats.bookmarksCount} bookmarked topics
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-amber-500" />
        </Link>
      </section>

      {/* Recently Viewed Topics */}
      <section aria-label="Recently viewed topics" className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-slate-500 dark:text-zinc-400" />
            <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-zinc-100">
              Recently Viewed
            </h2>
          </div>
          {recentlyViewedTopics.length > 0 && (
            <Link
              to="/my-learning?tab=recent"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
            >
              View all ({recentlyViewedTopics.length})
            </Link>
          )}
        </div>

        {recentPreview.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No recently viewed topics yet"
            description="Open any React or Node.js topic from the Learning section to start building your study history."
            action={
              <Link
                to="/learn"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                <BookOpen className="h-4 w-4" />
                <span>Start Exploring</span>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {recentPreview.map((topic) => (
              <TopicCard
                key={topic.id}
                topic={topic}
                showPhase
                subtitleMeta={formatRelativeTime(topic.viewedAt)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
