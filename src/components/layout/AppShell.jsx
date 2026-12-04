import { NavLink } from 'react-router-dom';
import {
  BookOpen,
  Bookmark,
  Code2,
  Download,
  LayoutDashboard,
  Moon,
  Sun,
  Zap,
} from 'lucide-react';
import { useLearning } from '../../context/LearningContext';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { ProgressBar } from '../common/ProgressBar';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard, end: true },
  { to: '/learn', label: 'Learning', shortLabel: 'Learn', icon: BookOpen },
  { to: '/revision', label: 'Quick Revision', shortLabel: 'Revise', icon: Zap },
  { to: '/my-learning', label: 'My Learning', shortLabel: 'Saved', icon: Bookmark },
];

export function AppShell({ children }) {
  const { isDark, toggleTheme, stats, loading } = useLearning();
  const { canInstall, isInstalled, promptInstall } = usePWAInstall();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Desktop Left Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex dark:border-zinc-800/90 dark:bg-zinc-900/95">
        <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-5 dark:border-zinc-800">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-sm">
            <Code2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-zinc-100">
              Dev Learning Hub
            </p>
            <p className="truncate text-[11px] font-medium text-slate-500 dark:text-zinc-400">
              React & Node.js Workspace
            </p>
          </div>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="space-y-3 border-t border-slate-200 p-4 dark:border-zinc-800">
          {!loading && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-slate-600 dark:text-zinc-400">Overall Progress</span>
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  {stats.progressPercent}%
                </span>
              </div>
              <div className="mt-2">
                <ProgressBar
                  value={stats.completedCount}
                  max={stats.totalCount}
                  heightClass="h-1.5"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-zinc-500">
                {stats.completedCount} of {stats.totalCount} topics completed
              </p>
            </div>
          )}

          {canInstall && (
            <button
              type="button"
              onClick={promptInstall}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Install App</span>
            </button>
          )}

          {isInstalled && (
            <div className="rounded-xl bg-emerald-50 px-3 py-1.5 text-center text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
              Installed as App
            </div>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <span className="flex items-center gap-2">
              {isDark ? (
                <Moon className="h-3.5 w-3.5 text-indigo-400" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-amber-500" />
              )}
              <span>{isDark ? 'Dark Mode' : 'Light Mode'}</span>
            </span>
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:bg-zinc-800 dark:text-zinc-400">
              Switch
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile & Tablet Sticky Header */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md lg:hidden dark:border-zinc-800 dark:bg-zinc-900/90">
        <NavLink to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-sm">
            <Code2 className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-zinc-100">
            Dev Learning Hub
          </span>
        </NavLink>

        <div className="flex items-center gap-2">
          {canInstall && (
            <button
              type="button"
              onClick={promptInstall}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Install</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {isDark ? (
              <Moon className="h-4 w-4 text-indigo-400" />
            ) : (
              <Sun className="h-4 w-4 text-amber-500" />
            )}
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="pb-24 lg:pl-64 lg:pb-12">
        <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md lg:hidden dark:border-zinc-800 dark:bg-zinc-900/95"
      >
        <div className="grid grid-cols-4">
          {NAV_ITEMS.map(({ to, shortLabel, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                      isActive ? 'bg-indigo-50 dark:bg-indigo-950/70' : ''
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span>{shortLabel}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
