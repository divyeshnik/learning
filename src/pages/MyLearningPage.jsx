import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  Clock,
  Download,
  Trash2,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingState } from '../components/common/LoadingState';
import { ProgressBar } from '../components/common/ProgressBar';
import { TopicCard } from '../components/common/TopicCard';

function formatViewedTime(timestamp) {
  if (!timestamp) return null;
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return null;
  }
}

export function MyLearningPage() {
  const {
    topics,
    bookmarkedSet,
    completedSet,
    recentlyViewedTopics,
    clearRecentHistory,
    stats,
    loading,
    error,
    reload,
  } = useLearning();
  const { canInstall, isInstalled, promptInstall } = usePWAInstall();

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'bookmarked';

  const bookmarkedTopics = useMemo(
    () => topics.filter((t) => bookmarkedSet.has(t.id)),
    [topics, bookmarkedSet]
  );

  const completedTopics = useMemo(
    () => topics.filter((t) => completedSet.has(t.id)),
    [topics, completedSet]
  );

  function setTab(tabId) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (tabId === 'bookmarked') {
          next.delete('tab');
        } else {
          next.set('tab', tabId);
        }
        return next;
      },
      { replace: true }
    );
  }

  if (loading) {
    return <LoadingState message="Loading your saved learning activity..." />;
  }

  if (error) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Unable to load your learning data"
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

  const tabs = [
    {
      id: 'bookmarked',
      label: 'Bookmarked',
      count: bookmarkedTopics.length,
      icon: Bookmark,
    },
    {
      id: 'completed',
      label: 'Completed',
      count: completedTopics.length,
      icon: CheckCircle2,
    },
    {
      id: 'recent',
      label: 'Recently Viewed',
      count: recentlyViewedTopics.length,
      icon: Clock,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-zinc-100">
            My Learning
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            Your bookmarked topics, completed progress, and recently viewed history.
          </p>
        </div>

        {canInstall && (
          <button
            type="button"
            onClick={promptInstall}
            className="inline-flex items-center gap-2 self-start rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Install App</span>
          </button>
        )}
      </div>

      {/* Learning Progress Breakdown */}
      <section
        aria-label="Learning progress summary"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900/80"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
              Overall Learning Progress
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
              {stats.completedCount} of {stats.totalCount} total topics completed
            </p>
          </div>
          <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
            {stats.progressPercent}%
          </span>
        </div>

        <div className="mt-3">
          <ProgressBar
            value={stats.completedCount}
            max={stats.totalCount}
            heightClass="h-2.5"
          />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 dark:border-zinc-800">
          <div>
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-slate-700 dark:text-zinc-300">React</span>
              <span className="text-sky-600 dark:text-sky-400">
                {stats.reactCompletedCount}/{stats.reactCount} ({stats.reactProgressPercent}%)
              </span>
            </div>
            <div className="mt-1.5">
              <ProgressBar
                value={stats.reactCompletedCount}
                max={stats.reactCount}
                colorClass="bg-sky-500"
                heightClass="h-1.5"
                label="React completion"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-slate-700 dark:text-zinc-300">Node.js</span>
              <span className="text-emerald-600 dark:text-emerald-400">
                {stats.nodeCompletedCount}/{stats.nodeCount} ({stats.nodeProgressPercent}%)
              </span>
            </div>
            <div className="mt-1.5">
              <ProgressBar
                value={stats.nodeCompletedCount}
                max={stats.nodeCount}
                colorClass="bg-emerald-500"
                heightClass="h-1.5"
                label="Node.js completion"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Tabs Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="My Learning lists"
          className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-200/70 p-1 dark:bg-zinc-900"
        >
          {tabs.map(({ id, label, count, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                    active
                      ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-300'
                      : 'bg-slate-300/60 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {activeTab === 'recent' && recentlyViewedTopics.length > 0 && (
          <button
            type="button"
            onClick={clearRecentHistory}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-rose-900 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {/* Tab Panels */}
      {activeTab === 'bookmarked' && (
        <section aria-label="Bookmarked topics">
          {bookmarkedTopics.length === 0 ? (
            <EmptyState
              icon={Bookmark}
              title="No bookmarked topics yet"
              description="Bookmark important or tricky topics while studying so you can revisit or revise them quickly."
              action={
                <Link
                  to="/learn"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Browse Topics</span>
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {bookmarkedTopics.map((topic) => (
                <TopicCard key={topic.id} topic={topic} showPhase />
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === 'completed' && (
        <section aria-label="Completed topics">
          {completedTopics.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="No completed topics yet"
              description="Mark topics as completed once you understand the explanation, example, and key points."
              action={
                <Link
                  to="/learn"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Start Learning</span>
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {completedTopics.map((topic) => (
                <TopicCard key={topic.id} topic={topic} showPhase />
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === 'recent' && (
        <section aria-label="Recently viewed topics">
          {recentlyViewedTopics.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No recently viewed topics"
              description="Topics you open will automatically appear here for quick continuation."
              action={
                <Link
                  to="/learn"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Open Learning Library</span>
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {recentlyViewedTopics.map((topic) => (
                <TopicCard
                  key={topic.id}
                  topic={topic}
                  showPhase
                  subtitleMeta={formatViewedTime(topic.viewedAt)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Subtle Offline / PWA note */}
      {isInstalled && (
        <p className="text-center text-xs text-slate-400 dark:text-zinc-500">
          Running in installed PWA mode · Progress is saved locally on this device.
        </p>
      )}
    </div>
  );
}
