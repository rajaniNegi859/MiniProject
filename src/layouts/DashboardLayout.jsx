import React, { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import ThemeToggle from "../components/ThemeToggle";
import Button from "../components/Button";
import ToastContainer from "../components/ToastContainer";

const DashboardLayout = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const isAdmin = user?.role === "admin";

  const navItems = [
    { name: "Overview", to: "/dashboard" },
    { name: "Home", to: "/" },
    isAdmin ? { name: "Admin Panel", to: "/admin" } : null,
    { name: "Elections", to: "/dashboard/elections" },
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <ToastContainer />
      <div className="lg:hidden">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
          <div className="flex items-center gap-2 text-base font-semibold">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-sky-500 text-white shadow-lg shadow-primary-500/30">
              V
            </span>
            <span className="gradient-text">VoteSphere</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
              aria-label="Toggle sidebar"
            >
              {isOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>
        {isOpen ? (
          <div className="border-b border-slate-200 bg-white px-4 py-4 shadow-lg dark:border-slate-800 dark:bg-slate-950">
            <nav className="flex flex-col gap-3">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3 py-2 text-sm font-semibold transition ${
                      isActive
                        ? "bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-200"
                        : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-900"
                    }`
                  }
                >
                  {item.name}
                </NavLink>
              ))}
            </nav>
          </div>
        ) : null}
      </div>

      <div className="grid min-h-screen lg:grid-cols-[280px_1fr]">
        <aside className="hidden border-r border-slate-200 bg-white/80 p-6 backdrop-blur dark:border-slate-800 dark:bg-slate-950/70 lg:flex lg:flex-col">
          <div className="flex items-center gap-2 text-lg font-semibold">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-sky-500 text-white shadow-lg shadow-primary-500/30">
              V
            </span>
            <span className="gradient-text">VoteSphere</span>
          </div>

          <nav className="mt-10 flex flex-1 flex-col gap-3">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-sm font-semibold transition ${
                    isActive
                      ? "bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-200"
                      : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-900"
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div>
              <p className="text-xs uppercase text-slate-400">Signed in</p>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {isAuthenticated ? (user?.name ?? "User") : "Guest"}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {user?.email ?? "—"}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <ThemeToggle />
              {isAuthenticated ? (
                <Button variant="secondary" size="sm" onClick={logout}>
                  Logout
                </Button>
              ) : null}
            </div>
          </div>
        </aside>

        <main className="px-4 py-6 sm:px-6 lg:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
