export function TechBadge({ technology, sourceId, className = '' }) {
  const isReact =
    sourceId === 'react' ||
    (typeof technology === 'string' && technology.toLowerCase().startsWith('react'));
  const isExpress =
    typeof technology === 'string' && technology.toLowerCase().includes('express');

  let styles =
    'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60';
  let dotColor = 'bg-emerald-500';

  if (isReact) {
    styles =
      'bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60';
    dotColor = 'bg-sky-500';
  } else if (isExpress) {
    styles =
      'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60';
    dotColor = 'bg-amber-500';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
      <span>{technology}</span>
    </span>
  );
}

export function DifficultyBadge({ difficulty, className = '' }) {
  const stylesByLevel = {
    Beginner:
      'bg-teal-50 text-teal-700 border-teal-200/80 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800/60',
    Intermediate:
      'bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800/60',
    Advanced:
      'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60',
  };

  const style =
    stylesByLevel[difficulty] ||
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${style} ${className}`}
    >
      {difficulty}
    </span>
  );
}
