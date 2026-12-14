import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex max-w-sm flex-col gap-2.5">
      {toasts.map((toast) => {
        const style =
          toast.type === 'error'
            ? 'border-rose-200 bg-white text-rose-800 dark:border-rose-800/70 dark:bg-[#1A1325] dark:text-rose-200'
            : toast.type === 'info'
              ? 'border-sky-200 bg-white text-sky-900 dark:border-sky-800/70 dark:bg-[#0E203D] dark:text-sky-100'
              : 'border-sky-200 bg-white text-slate-900 dark:border-sky-700/70 dark:bg-[#0D213F] dark:text-white';

        return (
          <div
            key={toast.id}
            className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 shadow-xl shadow-blue-950/15 backdrop-blur-md transition-all ${style}`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
            ) : toast.type === 'info' ? (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
            )}
            <span className="flex-1 text-xs sm:text-sm font-medium leading-snug">{toast.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded p-0.5 opacity-60 hover:opacity-100"
              aria-label="ปิดการแจ้งเตือน"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
