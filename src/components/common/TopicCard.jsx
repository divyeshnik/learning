import { Link } from 'react-router-dom';
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Circle,
  ChevronRight,
} from 'lucide-react';
import { useLearning } from '../../context/LearningContext';
import { DifficultyBadge, TechBadge } from './Badge';

export function TopicCard({
  topic,
  showPhase = false,
  subtitleMeta = null,
}) {
  const { completedSet, bookmarkedSet, toggleComplete, toggleBookmark } =
    useLearning();

  const isCompleted = completedSet.has(topic.id);
  const isBookmarked = bookmarkedSet.has(topic.id);

  return (
    <div
      className={`group relative flex items-start gap-3 rounded-xl border p-4 transition-all duration-150 ${
        isCompleted
          ? 'border-emerald-200/80 bg-emerald-50/30 hover:border-emerald-300 dark:border-emerald-900/50 dark:bg-emerald-950/15 dark:hover:border-emerald-800'
          : 'border-slate-200 bg-white hover:border-indigo-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-indigo-700/70'
      }`}
    >
      <button
        type="button"
        onClick={() => toggleComplete(topic.id)}
        aria-label={isCompleted ? `Mark "${topic.title}" as incomplete` : `Mark "${topic.title}" as completed`}
        title={isCompleted ? 'Completed (click to toggle)' : 'Mark as completed'}
        className="mt-0.5 shrink-0 rounded-full p-0.5 text-slate-400 transition-colors hover:text-emerald-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-zinc-500 dark:hover:text-emerald-400"
      >
        {isCompleted ? (
          <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Circle className="h-5 w-5" />
        )}
      </button>

      <Link
        to={`/topic/${topic.id}`}
        className="min-w-0 flex-1 focus:outline-none"
      >
        <div className="flex flex-wrap items-center gap-2">
          <TechBadge
            technology={topic.sectionTechnology || topic.technology}
            sourceId={topic.sourceId}
          />
          <DifficultyBadge difficulty={topic.difficulty} />
          {showPhase && (
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Phase {topic.phaseNumber}
            </span>
          )}
          {subtitleMeta && (
            <span className="text-xs text-slate-400 dark:text-zinc-500">
              {subtitleMeta}
            </span>
          )}
        </div>

        <h3 className="mt-2 text-base font-semibold leading-snug text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-zinc-100 dark:group-hover:text-indigo-400">
          {topic.title}
        </h3>

        {topic.oneLineRevision && (
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
            {topic.oneLineRevision}
          </p>
        )}
      </Link>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => toggleBookmark(topic.id)}
          aria-label={isBookmarked ? `Remove bookmark for "${topic.title}"` : `Bookmark "${topic.title}"`}
          title={isBookmarked ? 'Bookmarked' : 'Bookmark topic'}
          className={`rounded-lg p-2 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
            isBookmarked
              ? 'bg-amber-50 text-amber-600 hover:bg-amber-100 dark:bg-amber-950/50 dark:text-amber-400 dark:hover:bg-amber-950'
              : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200'
          }`}
        >
          {isBookmarked ? (
            <BookmarkCheck className="h-4 w-4" />
          ) : (
            <Bookmark className="h-4 w-4" />
          )}
        </button>

        <Link
          to={`/topic/${topic.id}`}
          aria-label={`Open ${topic.title}`}
          className="hidden rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 sm:inline-flex dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
        >
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
