'use client';

import { ThemeToggle } from './theme-toggle';
import { Database, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { checkHealth } from '@/lib/api';

export function Header() {
  const [vectorDb, setVectorDb] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean | null>(null);

  useEffect(() => {
    let isMounted = true;
    checkHealth()
      .then((health) => {
        if (isMounted) {
          setVectorDb(health.vector_db);
          setIsOnline(true);
        }
      })
      .catch(() => {
        if (isMounted) {
          setIsOnline(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <header className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
      <div>
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs">
            <Sparkles className="h-4 w-4" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
            RAGS — Modular RAG
          </h1>
          {vectorDb && (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
              <Database className="h-3 w-3" />
              {vectorDb}
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Upload DOCX documents and ask questions answered from their content.
        </p>
      </div>

      <div className="flex items-center gap-3">
        {isOnline !== null && (
          <div
            className={`flex items-center gap-1.5 text-xs font-medium ${
              isOnline
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-amber-600 dark:text-amber-400'
            }`}
            title={isOnline ? 'Backend connected' : 'Backend unavailable'}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
              }`}
            />
            {isOnline ? 'Backend Online' : 'Backend Offline'}
          </div>
        )}
        <ThemeToggle />
      </div>
    </header>
  );
}

