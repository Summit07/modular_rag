'use client';

import { useState, useRef, useEffect } from 'react';
import {
  MessageSquare,
  Send,
  Loader2,
  ChevronDown,
  AlertCircle,
  FileQuestion,
  Sparkles,
} from 'lucide-react';
import { ChatExchange } from '@/types/api';
import { askQuestion, apiErrorMessage } from '@/lib/api';

const MAX_QUESTION_LENGTH = 2000;

interface ChatProps {
  documentCount?: number;
}

export function Chat({ documentCount }: ChatProps) {
  const [question, setQuestion] = useState('');
  const [exchanges, setExchanges] = useState<ChatExchange[]>([]);
  const [pending, setPending] = useState(false);
  const exchangesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    exchangesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [exchanges, pending]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || pending) return;

    const exchangeId = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const newExchange: ChatExchange = {
      id: exchangeId,
      question: trimmed,
      sources: [],
      timestamp: new Date(),
    };

    setExchanges((prev) => [...prev, newExchange]);
    setQuestion('');
    setPending(true);

    try {
      const response = await askQuestion(trimmed);
      setExchanges((prev) =>
        prev.map((ex) =>
          ex.id === exchangeId
            ? {
                ...ex,
                answer: response.answer,
                sources: response.sources,
              }
            : ex
        )
      );
    } catch (err) {
      const errorMsg = apiErrorMessage(err);
      setExchanges((prev) =>
        prev.map((ex) =>
          ex.id === exchangeId
            ? {
                ...ex,
                error: errorMsg,
              }
            : ex
        )
      );
    } finally {
      setPending(false);
      // refocus textarea on desktop
      textareaRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const isInputValid = question.trim().length > 0;

  return (
    <section className="flex h-full min-h-[580px] flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800/80">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Ask the documents
          </h2>
        </div>
        {exchanges.length > 0 && (
          <button
            type="button"
            onClick={() => setExchanges([])}
            className="text-xs text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
          >
            Clear conversation
          </button>
        )}
      </div>

      {/* Exchanges Feed */}
      <div className="my-4 flex-1 space-y-4 overflow-y-auto pr-1">
        {exchanges.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 p-6 text-center text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <FileQuestion className="mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
            <p className="text-sm font-medium">No questions asked yet</p>
            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
              {documentCount === 0
                ? 'Upload a DOCX document on the left panel, then ask a question about it.'
                : 'Ask any question to retrieve answers grounded in your indexed documents.'}
            </p>
          </div>
        ) : (
          exchanges.map((exchange) => (
            <article
              key={exchange.id}
              className="rounded-lg border border-slate-100 bg-slate-50/70 p-4 transition-all dark:border-slate-800/60 dark:bg-slate-800/30"
            >
              {/* Question */}
              <div className="flex items-start gap-2.5">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-900/60 dark:text-blue-300">
                  Q
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {exchange.question}
                  </p>
                </div>
              </div>

              {/* Answer / Status */}
              <div className="mt-3.5 pl-8.5">
                {exchange.error ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                    <span>{exchange.error}</span>
                  </div>
                ) : exchange.answer === undefined ? (
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600 dark:text-blue-400" />
                    <span>Thinking and searching documents…</span>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-start gap-2">
                      <div className="flex h-6 w-6 -ml-8.5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">
                        <Sparkles className="h-3 w-3" />
                      </div>
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                        {exchange.answer}
                      </p>
                    </div>

                    {/* Sources collapsible */}
                    {exchange.sources && exchange.sources.length > 0 && (
                      <details className="group mt-4 rounded-lg border border-slate-200/80 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-900/80">
                        <summary className="flex cursor-pointer items-center justify-between font-medium text-blue-600 transition hover:text-blue-700 select-none dark:text-blue-400 dark:hover:text-blue-300">
                          <span>Sources ({exchange.sources.length})</span>
                          <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
                        </summary>
                        <ol className="mt-3 space-y-3 pt-2">
                          {exchange.sources.map((src) => (
                            <li
                              key={`${src.document_id}-${src.chunk_index}`}
                              className="border-t border-slate-100 pt-2.5 first:border-0 first:pt-0 dark:border-slate-800"
                            >
                              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                                <span className="font-semibold text-slate-700 dark:text-slate-300">
                                  {src.filename}
                                </span>
                                <span>·</span>
                                <span>chunk {src.chunk_index + 1}</span>
                                <span>·</span>
                                <span className="inline-flex items-center rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                  score: {Number(src.score).toFixed(2)}
                                </span>
                              </div>
                              <blockquote className="mt-1.5 rounded-md border-l-2 border-blue-500 bg-slate-50 p-2.5 font-mono text-[11px] leading-relaxed text-slate-600 whitespace-pre-wrap dark:border-blue-400 dark:bg-slate-800/60 dark:text-slate-300">
                                {src.text}
                              </blockquote>
                            </li>
                          ))}
                        </ol>
                      </details>
                    )}
                  </div>
                )}
              </div>
            </article>
          ))
        )}
        <div ref={exchangesEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="mt-2 border-t border-slate-100 pt-4 dark:border-slate-800/80">
        <div className="relative">
          <textarea
            ref={textareaRef}
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={MAX_QUESTION_LENGTH}
            placeholder="Ask a question about your documents… (Press Enter to submit, Shift+Enter for new line)"
            aria-label="Question input"
            disabled={pending}
            className="w-full resize-none rounded-lg border border-slate-300 bg-white p-3 pr-20 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-500"
          />
          <div className="absolute bottom-3 right-3 flex items-center gap-2">
            <span className="text-[10px] text-slate-400 dark:text-slate-500">
              {question.length}/{MAX_QUESTION_LENGTH}
            </span>
            <button
              type="submit"
              disabled={!isInputValid || pending}
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              {pending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Asking…</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  <span>Ask</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}

