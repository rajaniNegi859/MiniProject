import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import useAuth from "../hooks/useAuth";
import useElections from "../hooks/useElections";
import ElectionCard from "../components/ElectionCard";
import Skeleton from "../components/Skeleton";
import Button from "../components/Button";

const Home = () => {
  const { isAuthenticated } = useAuth();
  const { elections, loading } = useElections();

  const activeElections = elections.filter(
    (election) => election.status === "Active",
  );
  const completedElections = elections.filter(
    (election) => election.status === "Ended",
  );
  const totalVotes = elections.reduce(
    (sum, election) =>
      sum +
      election.candidates.reduce(
        (candidateSum, candidate) => candidateSum + candidate.votes,
        0,
      ),
    0,
  );
  const liveResultsLink = activeElections.length
    ? `/elections/${activeElections[0].id}/results`
    : "/";
  const completedResultsLink = completedElections.length
    ? `/elections/${completedElections[0].id}/results`
    : "/";

  return (
    <div className="space-y-16 pb-20">
      <section className="bg-gradient-to-br from-primary-50 via-white to-sky-50 py-16 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
        <div className="container-app grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-primary-700 shadow-sm dark:bg-slate-900 dark:text-primary-200">
              Secure • Transparent • Modern
            </span>
            <h1 className="text-balance text-4xl font-semibold leading-tight text-slate-900 dark:text-white sm:text-5xl">
              Run elections with <span className="gradient-text">clarity</span>{" "}
              and confidence.
            </h1>
            <p className="text-balance text-base text-slate-600 dark:text-slate-300">
              VoteSphere helps communities, teams, and campuses launch secure
              elections with real-time results, candidate insights, and
              delightful UX.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to={isAuthenticated ? "/dashboard" : "/signup"}>
                <Button size="lg">Get started</Button>
              </Link>
              <Link to={liveResultsLink}>
                <Button
                  variant="secondary"
                  size="lg"
                  disabled={!activeElections.length}
                >
                  View live results
                </Button>
              </Link>
            </div>
            <div className="flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="rounded-full bg-white px-3 py-1 font-semibold shadow-sm dark:bg-slate-900">
                SOC 2 ready
              </span>
              <span className="rounded-full bg-white px-3 py-1 font-semibold shadow-sm dark:bg-slate-900">
                Role-based access
              </span>
              <span className="rounded-full bg-white px-3 py-1 font-semibold shadow-sm dark:bg-slate-900">
                100% auditability
              </span>
            </div>
          </div>

          <motion.div
            className="card grid gap-6 p-6"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-400">
                  Active elections
                </p>
                <p className="text-2xl font-semibold text-slate-900 dark:text-white">
                  {loading ? "—" : activeElections.length}
                </p>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">
                Live now
              </span>
            </div>

            <div className="space-y-4">
              {loading ? (
                <div className="space-y-3">
                  <Skeleton variant="title" />
                  <Skeleton />
                  <Skeleton />
                </div>
              ) : (
                activeElections.slice(0, 2).map((election) => (
                  <div
                    key={election.id}
                    className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {election.title}
                    </p>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      {election.candidates.length} candidates · Voting open
                    </p>
                  </div>
                ))
              )}
            </div>

            <Link
              to="/dashboard"
              className="text-sm font-semibold text-primary-600 hover:underline"
            >
              Explore your dashboard →
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="container-app grid gap-6 md:grid-cols-3">
        {[
          {
            label: "Total elections",
            value: elections.length,
            accent: "from-primary-600 to-sky-500",
          },
          {
            label: "Completed elections",
            value: completedElections.length,
            accent: "from-emerald-500 to-teal-400",
          },
          {
            label: "Total votes cast",
            value: totalVotes,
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
              {loading && typeof stat.value === "number" ? "—" : stat.value}
            </p>
          </div>
        ))}
      </section>

      <section className="container-app space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400">
              Active elections
            </p>
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
              Vote in current elections
            </h2>
          </div>
          <Link
            to={isAuthenticated ? "/dashboard" : "/login"}
            className="text-sm font-semibold text-primary-600 hover:underline"
          >
            {isAuthenticated ? "Go to dashboard" : "Login to vote"}
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="card p-6">
                <Skeleton variant="title" />
                <Skeleton className="mt-4" />
                <Skeleton className="mt-2" />
                <Skeleton className="mt-6 h-10" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {activeElections.map((election) => (
              <ElectionCard key={election.id} election={election} />
            ))}
          </div>
        )}
      </section>

      <section className="container-app space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400">
              Completed elections
            </p>
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
              Explore outcomes and insights
            </h2>
          </div>
          {completedElections.length ? (
            <Link
              to={completedResultsLink}
              className="text-sm font-semibold text-primary-600 hover:underline"
            >
              View latest results
            </Link>
          ) : (
            <span className="text-sm font-semibold text-slate-400">
              No results yet
            </span>
          )}
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="card p-6">
                <Skeleton variant="title" />
                <Skeleton className="mt-4" />
                <Skeleton className="mt-2" />
                <Skeleton className="mt-6 h-10" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {completedElections.map((election) => (
              <ElectionCard key={election.id} election={election} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
