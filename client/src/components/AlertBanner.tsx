import React from 'react';

interface AlertBannerProps {
  type: 'error' | 'success';
  message: string;
  onDismiss: () => void;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({ type, message, onDismiss }) => {
  const isError = type === 'error';
  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-sm shadow-sm ${
        isError
          ? 'border-rose-200 bg-rose-50 text-rose-800'
          : 'border-emerald-200 bg-emerald-50 text-emerald-800'
      }`}
    >
      <div className="flex items-start gap-2.5">
        <span
          className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
            isError ? 'bg-rose-600' : 'bg-emerald-600'
          }`}
        >
          {isError ? '!' : '✓'}
        </span>
        <div>
          <p className="font-semibold">
            {isError ? 'Could not complete action' : 'Saved successfully'}
          </p>
          <p className="mt-0.5">{message}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        className={`rounded-lg px-2 py-0.5 text-sm font-bold transition ${
          isError ? 'text-rose-600 hover:bg-rose-100' : 'text-emerald-700 hover:bg-emerald-100'
        }`}
      >
        ×
      </button>
    </div>
  );
};
