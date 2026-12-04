export function ProgressBar({
  value = 0,
  max = 100,
  colorClass = 'bg-indigo-600 dark:bg-indigo-500',
  heightClass = 'h-2',
  label,
}) {
  const safeMax = max > 0 ? max : 1;
  const percent = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));

  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-zinc-800 ${heightClass}`}
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label || 'Learning progress'}
    >
      <div
        className={`h-full rounded-full transition-all duration-300 ease-out ${colorClass}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
