export function LoadingState({ message = 'Loading your learning library...' }) {
  return (
    <div className="space-y-6 py-4" role="status" aria-live="polite">
      <div className="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-zinc-400">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent dark:border-indigo-400 dark:border-t-transparent" />
        <span>{message}</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="h-3 w-24 rounded bg-slate-200 dark:bg-zinc-800" />
            <div className="mt-4 h-7 w-16 rounded bg-slate-200 dark:bg-zinc-800" />
            <div className="mt-3 h-2 w-full rounded bg-slate-100 dark:bg-zinc-800/70" />
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {[1, 2, 3].map((row) => (
          <div
            key={row}
            className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="h-4 w-48 rounded bg-slate-200 dark:bg-zinc-800" />
            <div className="mt-3 h-3 w-3/4 rounded bg-slate-100 dark:bg-zinc-800/70" />
          </div>
        ))}
      </div>
    </div>
  );
}
