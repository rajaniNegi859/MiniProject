import React from 'react';
import useUI from '../hooks/useUI';

const ThemeToggle = ({ className = '' }) => {
  const { darkMode, toggleDarkMode } = useUI();

  return (
    <button
      type="button"
      onClick={toggleDarkMode}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${className}`}
      aria-label="Toggle dark mode"
    >
      {darkMode ? (
        <span className="text-lg">🌙</span>
      ) : (
        <span className="text-lg">☀️</span>
      )}
    </button>
  );
};

export default ThemeToggle;
