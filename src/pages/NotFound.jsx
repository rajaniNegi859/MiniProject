import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="min-h-[calc(100vh-8rem)] bg-slate-50 py-16 dark:bg-slate-950">
      <div className="container-app">
        <div className="card mx-auto max-w-2xl p-10 text-center">
          <p className="text-xs uppercase tracking-wide text-slate-400">404 error</p>
          <h1 className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">
            Page not found
          </h1>
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
            The page you’re looking for doesn’t exist or has been moved. Head back to the homepage
            to explore active elections.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="rounded-xl bg-gradient-to-r from-primary-600 to-sky-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-primary-500/30"
            >
              Back to home
            </Link>
            <Link
              to="/dashboard"
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
            >
              Go to dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
