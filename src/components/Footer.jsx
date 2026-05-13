import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="border-t border-slate-200 bg-white/80 py-10 dark:border-slate-800 dark:bg-slate-950/80">
      <div className="container-app grid gap-10 lg:grid-cols-[1.2fr_1fr_1fr]">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-lg font-semibold">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-sky-500 text-white shadow-lg shadow-primary-500/30">
              V
            </span>
            <span className="gradient-text font-semibold">VoteSphere</span>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            A modern, secure, and transparent voting experience built for civic teams,
            campuses, and communities.
          </p>
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="rounded-full bg-emerald-100 px-3 py-1 font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">
              ISO-grade UX
            </span>
            <span className="rounded-full bg-sky-100 px-3 py-1 font-semibold text-sky-700 dark:bg-sky-900/40 dark:text-sky-200">
              Trusted by teams
            </span>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Product</h4>
          <div className="flex flex-col gap-2 text-slate-600 dark:text-slate-300">
            <Link to="/" className="transition hover:text-primary-600">Elections</Link>
            <Link to="/dashboard" className="transition hover:text-primary-600">Dashboard</Link>
            <Link to="/admin" className="transition hover:text-primary-600">Admin</Link>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Support</h4>
          <div className="flex flex-col gap-2 text-slate-600 dark:text-slate-300">
            <span>rajaninegi1136@gmail.com</span>
            <span>+91 9478204791</span>
            <span className="text-xs text-slate-400">Available 24/7</span>
          </div>
        </div>
      </div>

      <div className="container-app mt-10 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} VoteSphere. All rights reserved.</span>
        <span>Privacy · Terms · Security</span>
      </div>
    </footer>
  );  
};

export default Footer;
