'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex h-9 w-24 items-center justify-center rounded-lg border border-slate-200 bg-white/50 dark:border-slate-800 dark:bg-slate-900/50">
        <span className="h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <button
        type="button"
        onClick={() => setTheme('light')}
        aria-label="Light mode"
        className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
          theme === 'light'
            ? 'bg-blue-600 text-white shadow-xs'
            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
        }`}
        title="Light theme"
      >
        <Sun className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() => setTheme('dark')}
        aria-label="Dark mode"
        className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
          theme === 'dark'
            ? 'bg-blue-600 text-white shadow-xs'
            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
        }`}
        title="Dark theme"
      >
        <Moon className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() => setTheme('system')}
        aria-label="System mode"
        className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
          theme === 'system'
            ? 'bg-blue-600 text-white shadow-xs'
            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
        }`}
        title="Follow system theme"
      >
        <Monitor className="h-4 w-4" />
      </button>
    </div>
  );
}

