import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import useElections from "../hooks/useElections";
import useAuth from "../hooks/useAuth";
import ElectionCard from "../components/ElectionCard";
import Skeleton from "../components/Skeleton";
import Button from "../components/Button";

const DashboardElections = () => {
  const { elections, loading, error } = useElections();
  const { isAuthenticated } = useAuth();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return elections.filter((election) => {
      const matchesQuery =
        !normalizedQuery ||
        election.title.toLowerCase().includes(normalizedQuery) ||
        election.description.toLowerCase().includes(normalizedQuery);

      const matchesFilter =
        filter === "all" ||
        (filter === "active" && election.status === "Active") ||
        (filter === "ended" && election.status === "Ended");

      return matchesQuery && matchesFilter;
    });
  }, [elections, query, filter]);

  const activeCount = elections.filter(
    (election) => election.status === "Active",
  ).length;
  const endedCount = elections.filter(
    (election) => election.status === "Ended",
  ).length;

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-400">
            Elections
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">
            All elections
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Browse active and completed elections. You can view results anytime
            and vote while elections are active.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            variant={filter === "all" ? "primary" : "secondary"}
            onClick={() => setFilter("all")}
          >
            All ({elections.length})
          </Button>
          <Button
            variant={filter === "active" ? "primary" : "secondary"}
            onClick={() => setFilter("active")}
          >
            Active ({activeCount})
          </Button>
          <Button
            variant={filter === "ended" ? "primary" : "secondary"}
            onClick={() => setFilter("ended")}
          >
            Ended ({endedCount})
          </Button>
        </div>
      </div>

      <div className="card flex flex-wrap items-center gap-4 p-4">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search elections by title or description"
          className="h-11 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 shadow-sm outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-200/60 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
        />
        <Link to={isAuthenticated ? "/dashboard" : "/login"}>
          <Button variant="secondary">Back to dashboard</Button>
        </Link>
      </div>

      {error ? (
        <div className="card p-6 text-sm text-red-500">{error}</div>
      ) : loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="card p-6">
              <Skeleton variant="title" />
              <Skeleton className="mt-4" />
              <Skeleton className="mt-2" />
              <Skeleton className="mt-6 h-10" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-8 text-center">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            No elections found
          </h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            Try adjusting your search or filter to find elections.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((election) => (
            <ElectionCard key={election.id} election={election} />
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardElections;
