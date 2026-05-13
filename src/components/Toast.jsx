import React from 'react';

const typeStyles = {
  success: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-900/30 dark:text-emerald-100',
    dot: 'bg-emerald-500'
  },
  error: {
    container: 'border-red-200 bg-red-50 text-red-800 dark:border-red-800/60 dark:bg-red-900/30 dark:text-red-100',
    dot: 'bg-red-500'
  },
  info: {
    container: 'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-800/60 dark:bg-sky-900/30 dark:text-sky-100',
    dot: 'bg-sky-500'
  },
  warning: {
    container: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-900/30 dark:text-amber-100',
    dot: 'bg-amber-500'
  }
};

const Toast = ({ type = 'info', message, onClose }) => {
  const styles = typeStyles[type] || typeStyles.info;

  return (
    <div
      className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-sm shadow-lg shadow-slate-200/40 dark:shadow-slate-900/30 ${styles.container}`}
    >
      <div className="flex items-start gap-3">
        <span className={`mt-1.5 h-2.5 w-2.5 rounded-full ${styles.dot}`} />
        <p className="leading-relaxed">{message}</p>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-600 transition hover:bg-white/60 dark:text-slate-200 dark:hover:bg-slate-800/60"
        aria-label="Dismiss notification"
      >
        Close
      </button>
    </div>
  );
};

export default Toast;
