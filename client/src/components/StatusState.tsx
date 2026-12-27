import React from 'react';

interface StatusStateProps {
  loading?: boolean;
  error?: string | null;
  onDismissError?: () => void;
  empty?: boolean;
  emptyMessage?: string;
  children: React.ReactNode;
}

export const StatusState: React.FC<StatusStateProps> = ({
  loading,
  error,
  onDismissError,
  empty,
  emptyMessage = 'No records found.',
  children,
}) => {
  return (
    <div className="space-y-4">
      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-sm text-rose-800 shadow-sm"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white">
              !
            </span>
            <div>
              <p className="font-semibold">Action could not be completed</p>
              <p className="mt-0.5 text-rose-700">{error}</p>
            </div>
          </div>
          {onDismissError && (
            <button
              type="button"
              onClick={onDismissError}
              aria-label="Dismiss error"
              className="rounded-lg px-2 py-0.5 text-sm font-bold text-rose-600 hover:bg-rose-100"
            >
              ×
            </button>
          )}
        </div>
      )}

      {loading ? (
        <div className="ds-card flex flex-col items-center justify-center gap-3 py-14 text-sm text-slate-500">
          <span className="h-7 w-7 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
          <span>Loading live schedule data...</span>
        </div>
      ) : empty ? (
        <div className="ds-card flex flex-col items-center justify-center gap-2 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
          </div>
          <p className="text-sm font-semibold text-slate-700">{emptyMessage}</p>
          <p className="text-xs text-slate-500">New entries will appear here as soon as they are added.</p>
        </div>
      ) : (
        children
      )}
    </div>
  );
};
