import React from 'react';
import { Link } from 'react-router-dom';
import { formatDate } from '../utils/format';

const statusStyles = {
  Active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200',
  Ended: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
};

const ElectionCard = ({ election }) => {
  return (
    <div className="card hover-lift flex h-full flex-col gap-5 p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{election.title}</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{election.description}</p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            statusStyles[election.status] || statusStyles.Ended
          }`}
        >
          {election.status}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span>Start: {formatDate(election.startDate)}</span>
        <span>•</span>
        <span>End: {formatDate(election.endDate)}</span>
      </div>

      <div className="mt-auto flex flex-wrap gap-3">
        <Link
          to={`/elections/${election.id}`}
          className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-primary-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-primary-500/30 transition hover:shadow-primary-500/40"
        >
          View Details
        </Link>
        <Link
          to={`/elections/${election.id}/results`}
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          View Results
        </Link>
      </div>
    </div>
  );
};

export default ElectionCard;
