import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  FileText,
  Lightbulb,
  ListChecks,
  Sparkles,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { DifficultyBadge, TechBadge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingState } from '../components/common/LoadingState';
import { RichText } from '../components/common/RichText';
import { CodeBlock } from '../components/topic/CodeBlock';

export function TopicDetailPage() {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const {
    topics,
    topicMap,
    loading,
    error,
    reload,
    completedSet,
    bookmarkedSet,
    toggleComplete,
    toggleBookmark,
    recordView,
  } = useLearning();

  const { isCopied, copy } = useCopyToClipboard();

  const topic = topicMap.get(topicId);

  useEffect(() => {
    if (topic?.id) {
      recordView(topic.id);
    }
  }, [topic?.id, recordView]);

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [topicId]);

  const prevTopic =
    topic && topic.globalIndex > 0 ? topics[topic.globalIndex - 1] : null;
  const nextTopic =
    topic && topic.globalIndex < topics.length - 1
      ? topics[topic.globalIndex + 1]
      : null;

  useEffect(() => {
    function handleKeyDown(event) {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }
      if (event.key === 'ArrowLeft' && prevTopic) {
        navigate(`/topic/${prevTopic.id}`);
      } else if (event.key === 'ArrowRight' && nextTopic) {
        navigate(`/topic/${nextTopic.id}`);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [prevTopic, nextTopic, navigate]);

  if (loading) {
    return <LoadingState message="Loading topic details..." />;
  }

  if (error) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Unable to load topic"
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

  if (!topic) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Topic not found"
        description="The requested topic does not exist in your React or Node.js curriculum."
        action={
          <Link
            to="/learn"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Learning Library</span>
          </Link>
        }
      />
    );
  }

  const isCompleted = completedSet.has(topic.id);
  const isBookmarked = bookmarkedSet.has(topic.id);
  const revisionCopied = isCopied(`revision-${topic.id}`);

  return (
    <article className="mx-auto max-w-4xl space-y-6">
      {/* Top Back Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/learn?tech=${topic.sourceId}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to {topic.technology} Topics</span>
        </Link>

        <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
          Phase {topic.phaseNumber} · Topic #{topic.topicNumber}
        </span>
      </div>

      {/* Topic Header & Primary Actions */}
      <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-zinc-800 dark:bg-zinc-900/90">
        <div className="flex flex-wrap items-center gap-2">
          <TechBadge
            technology={topic.sectionTechnology || topic.technology}
            sourceId={topic.sourceId}
          />
          <DifficultyBadge difficulty={topic.difficulty} />
        </div>

        <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl dark:text-zinc-100">
          {topic.title}
        </h1>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => toggleComplete(topic.id)}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              isCompleted
                ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-500 dark:border-emerald-500 dark:bg-emerald-600 dark:hover:bg-emerald-500'
                : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/60 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300'
            }`}
          >
            {isCompleted ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>Completed</span>
              </>
            ) : (
              <>
                <Circle className="h-4 w-4" />
                <span>Mark as completed</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => toggleBookmark(topic.id)}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              isBookmarked
                ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300 dark:hover:bg-amber-950'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700'
            }`}
          >
            {isBookmarked ? (
              <>
                <BookmarkCheck className="h-4 w-4" />
                <span>Bookmarked</span>
              </>
            ) : (
              <>
                <Bookmark className="h-4 w-4" />
                <span>Bookmark</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Explanation */}
      {topic.explanation && (
        <section
          aria-labelledby="heading-explanation"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900/80"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-zinc-100">
            <FileText className="h-4 w-4 text-indigo-500" />
            <h2 id="heading-explanation">Explanation</h2>
          </div>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-700 sm:text-base sm:leading-7 dark:text-zinc-300">
            <RichText text={topic.explanation} />
          </p>
        </section>
      )}

      {/* Real-world Example */}
      {topic.example && (
        <section
          aria-labelledby="heading-example"
          className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-5 shadow-sm sm:p-6 dark:border-amber-900/40 dark:bg-amber-950/15"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-900 dark:text-amber-300">
            <Lightbulb className="h-4 w-4 text-amber-500" />
            <h2 id="heading-example">Example</h2>
          </div>
          <p className="mt-2.5 text-[15px] leading-relaxed text-slate-700 sm:text-base sm:leading-7 dark:text-zinc-300">
            <RichText text={topic.example} />
          </p>
        </section>
      )}

      {/* Syntax-Highlighted Code */}
      {topic.hasCode && (
        <section aria-labelledby="heading-code" className="space-y-2.5">
          <h2
            id="heading-code"
            className="text-sm font-semibold text-slate-900 dark:text-zinc-100"
          >
            Code Example
          </h2>
          <CodeBlock code={topic.code} copyId={`code-${topic.id}`} />
        </section>
      )}

      {/* Key Points */}
      {topic.keyPoints.length > 0 && (
        <section
          aria-labelledby="heading-keypoints"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900/80"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-zinc-100">
            <ListChecks className="h-4 w-4 text-emerald-500" />
            <h2 id="heading-keypoints">Key Points</h2>
          </div>
          <ul className="mt-3.5 space-y-2.5">
            {topic.keyPoints.map((point, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-700 dark:bg-zinc-950/60 dark:text-zinc-300"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  {idx + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <RichText text={point} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* One-Line Revision */}
      {topic.oneLineRevision && (
        <section
          aria-labelledby="heading-revision"
          className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 shadow-sm sm:p-6 dark:border-indigo-900/60 dark:bg-indigo-950/30"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-indigo-900 dark:text-indigo-200">
              <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h2 id="heading-revision">One-Line Revision</h2>
            </div>

            <button
              type="button"
              onClick={() => copy(topic.oneLineRevision, `revision-${topic.id}`)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                revisionCopied
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-100/60 dark:border-indigo-800 dark:bg-zinc-900 dark:text-indigo-300 dark:hover:bg-zinc-800'
              }`}
            >
              {revisionCopied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <p className="mt-3 text-base font-medium leading-relaxed text-slate-900 dark:text-zinc-100">
            {topic.oneLineRevision}
          </p>
        </section>
      )}

      {/* Previous / Next Navigation */}
      <nav
        aria-label="Topic pagination"
        className="grid grid-cols-1 gap-3 border-t border-slate-200 pt-6 sm:grid-cols-2 dark:border-zinc-800"
      >
        {prevTopic ? (
          <Link
            to={`/topic/${prevTopic.id}`}
            className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-indigo-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-indigo-700"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition-colors group-hover:bg-indigo-50 group-hover:text-indigo-600 dark:bg-zinc-800 dark:text-zinc-400 dark:group-hover:bg-indigo-950 dark:group-hover:text-indigo-400">
              <ArrowLeft className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                Previous
              </p>
              <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-zinc-100 dark:group-hover:text-indigo-400">
                {prevTopic.title}
              </p>
            </div>
          </Link>
        ) : (
          <div className="hidden sm:block" />
        )}

        {nextTopic && (
          <Link
            to={`/topic/${nextTopic.id}`}
            className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-right transition-all hover:border-indigo-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-indigo-700"
          >
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                Next
              </p>
              <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-zinc-100 dark:group-hover:text-indigo-400">
                {nextTopic.title}
              </p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition-colors group-hover:bg-indigo-50 group-hover:text-indigo-600 dark:bg-zinc-800 dark:text-zinc-400 dark:group-hover:bg-indigo-950 dark:group-hover:text-indigo-400">
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        )}
      </nav>
    </article>
  );
}
