import React from "react";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import useElections from "../hooks/useElections";
import Skeleton from "../components/Skeleton";
import Button from "../components/Button";

const Dashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const { loading, elections, getUserElections, userVotes } = useElections();

  const participated = getUserElections();
  const activeElections = elections.filter(
    (election) => election.status === "Active",
  );
  const completedElections = elections.filter(
    (election) => election.status === "Ended",
  );

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-400">
            User dashboard
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">
            Welcome{isAuthenticated ? `, ${user?.name ?? "Voter"}` : ""}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Track your participation, review elections, and monitor voting
            status.
          </p>
        </div>
      </div>

      {!isAuthenticated ? (
        <div className="card space-y-4 p-6">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            Sign in to view your dashboard
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Voting is available for authenticated users. Sign in to participate
            and see your voting history.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/login">
              <Button size="lg">Login</Button>
            </Link>
            <Link to="/signup">
              <Button variant="secondary" size="lg">
                Create account
              </Button>
            </Link>
          </div>
        </div>
      ) : null}

      <section className="grid gap-6 md:grid-cols-3">
        {[
          {
            label: "Active elections",
            value: activeElections.length,
            accent: "from-primary-600 to-sky-500",
          },
          {
            label: "Completed elections",
            value: completedElections.length,
            accent: "from-emerald-500 to-teal-400",
          },
          {
            label: "Participated elections",
            value: participated.length,
            accent: "from-indigo-500 to-purple-500",
          },
        ].map((stat) => (
          <div key={stat.label} className="card p-6">
            <div
              className={`h-2 w-20 rounded-full bg-gradient-to-r ${stat.accent}`}
            />
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              {stat.label}
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
              {loading ? "—" : stat.value}
            </p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400">
                Your participation
              </p>
              <h2 className="mt-2 text-xl font-semibold text-slate-900 dark:text-white">
                Elections you voted in
              </h2>
            </div>
            <Link
              to="/"
              className="text-sm font-semibold text-primary-600 hover:underline"
            >
              View all elections →
            </Link>
          </div>

          {loading ? (
            <div className="mt-6 space-y-3">
              <Skeleton variant="title" />
              <Skeleton />
              <Skeleton />
            </div>
          ) : participated.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              You have not voted in any elections yet. Browse active elections
              to get started.
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {participated.map((election) => (
                <div
                  key={election.id}
                  className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {election.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Status: {election.status}
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">
                      Voted
                    </span>
                  </div>
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    Selected candidate:{" "}
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {election.candidates.find(
                        (candidate) =>
                          candidate.index === userVotes[election.id],
                      )?.name ?? "—"}
                    </span>
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <Link
                      to={`/elections/${election.id}`}
                      className="text-xs font-semibold text-primary-600 hover:underline"
                    >
                      View details
                    </Link>
                    <Link
                      to={`/elections/${election.id}/results`}
                      className="text-xs font-semibold text-slate-500 hover:text-primary-600 dark:text-slate-400"
                    >
                      View results
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <p className="text-xs uppercase tracking-wide text-slate-400">
              Action center
            </p>
            <h3 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
              Next steps
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Stay engaged with active elections and track upcoming results.
            </p>
            <div className="mt-5 flex flex-col gap-3">
              <Link
                to="/"
                className="rounded-xl bg-gradient-to-r from-primary-600 to-sky-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-primary-500/30"
              >
                Browse active elections
              </Link>
              <Link
                to="/admin"
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
              >
                Go to admin panel
              </Link>
            </div>
          </div>

          <div className="card p-6">
            <p className="text-xs uppercase tracking-wide text-slate-400">
              Insights
            </p>
            <h3 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
              Participation health
            </h3>
            <div className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <div className="flex items-center justify-between">
                <span>Votes submitted</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {participated.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Active elections</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {activeElections.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
