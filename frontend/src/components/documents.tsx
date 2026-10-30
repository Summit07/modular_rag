'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FileText,
  Upload,
  RefreshCw,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { DocumentInfo } from '@/types/api';
import {
  deleteDocument,
  listDocuments,
  uploadDocument,
  apiErrorMessage,
} from '@/lib/api';

type UploadStatus =
  | { kind: 'idle' }
  | { kind: 'uploading'; percent: number }
  | { kind: 'indexing' }
  | { kind: 'success'; message: string }
  | { kind: 'error'; message: string };

interface DocumentsProps {
  onDocumentsChange?: (count: number) => void;
}

export function Documents({ onDocumentsChange }: DocumentsProps) {
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>({ kind: 'idle' });
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isBusy =
    uploadStatus.kind === 'uploading' || uploadStatus.kind === 'indexing';

  const refresh = useCallback(async () => {
    setLoading(true);
    setListError(null);
    try {
      const docs = await listDocuments();
      setDocuments(docs);
      onDocumentsChange?.(docs.length);
    } catch (err) {
      setListError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [onDocumentsChange]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setSelectedFile(file);
    setUploadStatus({ kind: 'idle' });
  };

  const handleUpload = async () => {
    if (!selectedFile || isBusy) return;

    setUploadStatus({ kind: 'uploading', percent: 0 });
    try {
      const doc = await uploadDocument(selectedFile, (percent) => {
        if (percent < 100) {
          setUploadStatus({ kind: 'uploading', percent });
        } else {
          setUploadStatus({ kind: 'indexing' });
        }
      });

      setUploadStatus({
        kind: 'success',
        message: `Indexed "${doc.filename}" (${doc.chunk_count} chunks).`,
      });
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      refresh();
    } catch (err) {
      setUploadStatus({
        kind: 'error',
        message: apiErrorMessage(err),
      });
    }
  };

  const handleDelete = async (doc: DocumentInfo) => {
    if (!window.confirm(`Delete "${doc.filename}" and all of its indexed chunks?`)) {
      return;
    }
    setDeletingId(doc.document_id);
    setListError(null);
    try {
      await deleteDocument(doc.document_id);
      setDocuments((prev) => {
        const next = prev.filter((d) => d.document_id !== doc.document_id);
        onDocumentsChange?.(next.length);
        return next;
      });
    } catch (err) {
      setListError(apiErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800/80">
        <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Documents
        </h2>
      </div>

      {/* Upload Box */}
      <div className="mt-4 flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".docx"
            onChange={handleFileChange}
            disabled={isBusy}
            aria-label="Choose DOCX document"
            className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-200 dark:text-slate-400 dark:file:bg-slate-800 dark:file:text-slate-300 dark:hover:file:bg-slate-700 disabled:opacity-50"
          />
          <button
            type="button"
            onClick={handleUpload}
            disabled={!selectedFile || isBusy}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {isBusy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            {uploadStatus.kind === 'uploading'
              ? `Uploading… ${uploadStatus.percent}%`
              : uploadStatus.kind === 'indexing'
              ? 'Indexing…'
              : 'Upload'}
          </button>
        </div>

        {/* Upload Status Alert */}
        {uploadStatus.kind !== 'idle' && (
          <div
            role={uploadStatus.kind === 'error' ? 'alert' : 'status'}
            className={`flex items-start gap-2 rounded-lg p-3 text-xs ${
              uploadStatus.kind === 'error'
                ? 'bg-red-50 text-red-800 border border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900/50'
                : uploadStatus.kind === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/50'
                : 'bg-blue-50 text-blue-800 border border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900/50'
            }`}
          >
            {uploadStatus.kind === 'error' && (
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
            )}
            {uploadStatus.kind === 'success' && (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            )}
            {isBusy && <Loader2 className="h-4 w-4 shrink-0 animate-spin text-blue-600 dark:text-blue-400" />}
            <div>
              {uploadStatus.kind === 'uploading' && `Uploading document… ${uploadStatus.percent}%`}
              {uploadStatus.kind === 'indexing' && 'Indexing document content…'}
              {uploadStatus.kind === 'success' && uploadStatus.message}
              {uploadStatus.kind === 'error' && uploadStatus.message}
            </div>
          </div>
        )}
      </div>

      {/* Indexed Documents Header */}
      <div className="mt-6 flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800/80">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          Indexed documents ({documents.length})
        </h3>
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 disabled:opacity-50 dark:text-blue-400 dark:hover:text-blue-300"
          title="Refresh document list"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Documents List Error */}
      {listError && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
          <span>{listError}</span>
        </div>
      )}

      {/* Documents List */}
      <div className="mt-3 flex-1 overflow-y-auto">
        {loading && documents.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
            <Loader2 className="mx-auto mb-1.5 h-4 w-4 animate-spin text-slate-400" />
            Loading documents…
          </div>
        ) : documents.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <FileText className="mx-auto mb-2 h-6 w-6 text-slate-300 dark:text-slate-600" />
            No documents indexed yet.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {documents.map((doc) => (
              <li
                key={doc.document_id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0 flex-1">
                  <p
                    className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100"
                    title={doc.filename}
                  >
                    {doc.filename}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {doc.chunk_count} {doc.chunk_count === 1 ? 'chunk' : 'chunks'} · {formatDate(doc.uploaded_at)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(doc)}
                  disabled={deletingId === doc.document_id}
                  className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2 py-1 text-[11px] font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40"
                  title="Delete document"
                >
                  {deletingId === doc.document_id ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Trash2 className="h-3 w-3" />
                  )}
                  {deletingId === doc.document_id ? 'Deleting…' : 'Delete'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
