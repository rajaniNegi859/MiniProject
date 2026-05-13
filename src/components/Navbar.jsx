import React, { useMemo, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import useElections from "../hooks/useElections";
import ThemeToggle from "./ThemeToggle";
import Button from "./Button";

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { elections } = useElections();
  const [isOpen, setIsOpen] = useState(false);
  const resultsLink = elections.length
    ? `/elections/${elections[0].id}/results`
    : "/";

  const navLinks = useMemo(() => {
    const links = [
      { name: "Home", to: "/" },
      { name: "Results", to: resultsLink },
      { name: "Dashboard", to: "/dashboard" },
    ];

    if (user?.role === "admin") {
      links.push({ name: "Admin", to: "/admin" });
    }

    return links;
  }, [resultsLink, user?.role]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
      <div className="container-app flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-lg font-semibold">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-sky-500 text-white shadow-lg shadow-primary-500/30">
            V
          </span>
          <span className="gradient-text font-semibold">VoteSphere</span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) =>
            link.name === "Results" && resultsLink === "/" ? (
              <span
                key={link.to}
                className="text-sm font-semibold text-slate-400"
              >
                Results
              </span>
            ) : (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `text-sm font-semibold transition ${
                    isActive
                      ? "text-primary-600"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                  }`
                }
              >
                {link.name}
              </NavLink>
            ),
          )}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggle />
          {isAuthenticated ? (
            <>
              <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600 dark:bg-slate-900 dark:text-slate-200">
                {user?.name ?? "User"}
              </div>
              <Button variant="secondary" onClick={logout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="rounded-xl bg-gradient-to-r from-primary-600 to-sky-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-primary-500/30 transition hover:shadow-primary-500/40"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-3 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
            aria-label="Toggle navigation"
          >
            <span className="text-lg">{isOpen ? "✕" : "☰"}</span>
          </button>
        </div>
      </div>

      {isOpen ? (
        <div className="border-t border-slate-200 bg-white/90 px-4 py-4 shadow-lg backdrop-blur dark:border-slate-800 dark:bg-slate-950/90 lg:hidden">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) =>
              link.name === "Results" && resultsLink === "/" ? (
                <span
                  key={link.to}
                  className="text-sm font-semibold text-slate-400"
                >
                  Results
                </span>
              ) : (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `text-sm font-semibold transition ${
                      isActive
                        ? "text-primary-600"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                    }`
                  }
                >
                  {link.name}
                </NavLink>
              ),
            )}

            <div className="flex flex-col gap-3 pt-2">
              {isAuthenticated ? (
                <>
                  <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600 dark:bg-slate-900 dark:text-slate-200">
                    Signed in as {user?.name ?? "User"}
                  </div>
                  <Button variant="secondary" onClick={logout}>
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setIsOpen(false)}
                    className="rounded-xl bg-gradient-to-r from-primary-600 to-sky-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-primary-500/30 transition hover:shadow-primary-500/40"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
};

export default Navbar;
