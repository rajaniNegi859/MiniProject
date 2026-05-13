import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import useElections from "../hooks/useElections";
import useAuth from "../hooks/useAuth";
import Skeleton from "../components/Skeleton";
import { clampPercent, formatPercentage } from "../utils/format";

const Results = () => {
  const { id } = useParams();
  const {
    loading,
    resultsLoading,
    fetchResults,
    getElectionById,
    fetchElectionById,
  } = useElections();
  const { isAuthenticated } = useAuth();

  const [election, setElection] = useState(null);
  const [results, setResults] = useState(null);
  const [resultsError, setResultsError] = useState("");

  useEffect(() => {
    let isMounted = true;
    const existing = getElectionById(id);

    if (existing) {
      setElection(existing);
    } else if (id) {
      const loadElection = async () => {
        const fetched = await fetchElectionById(id);
        if (isMounted) {
          setElection(fetched);
        }
      };
      loadElection();
    }

    return () => {
      isMounted = false;
    };
  }, [id, getElectionById, fetchElectionById]);

  useEffect(() => {
    let isMounted = true;

    const loadResults = async () => {
      const response = await fetchResults(id);
      if (!isMounted) return;
      if (!response.success) {
        setResultsError(response.message || "Unable to load results.");
        setResults(null);
        return;
      }
      setResults(response.data);
      setResultsError("");
    };

    if (id) {
      loadResults();
    }

    return () => {
      isMounted = false;
    };
  }, [fetchResults, id]);

  if (loading || resultsLoading) {
    return (
      <div className="container-app py-12">
        <div className="card space-y-4 p-6">
          <Skeleton variant="title" />
          <Skeleton />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="container-app py-16">
        <div className="card p-8 text-center">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
            {resultsError ? "Unable to load results" : "Results not found"}
          </h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            {resultsError
              ? resultsError
              : "The election results you are looking for do not exist or have been removed."}
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex rounded-xl bg-gradient-to-r from-primary-600 to-sky-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-primary-500/30"
          >
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  const enrichedCandidates = results.candidates.map((candidate) => {
    const match = election?.candidates?.find(
      (item) => item.name === candidate.name,
    );
    return {
      ...candidate,
      avatar:
        match?.avatar ||
        match?.image ||
        `https://i.pravatar.cc/150?u=${encodeURIComponent(candidate.name)}`,
      description: match?.description || "",
    };
  });

  const chartData = enrichedCandidates.map((candidate) => ({
    name: candidate.name,
    votes: candidate.votes,
  }));

  const totalVotes = results.totalVotes || 1;
  const winner = enrichedCandidates.length
    ? enrichedCandidates.reduce((prev, current) =>
        current.votes > prev.votes ? current : prev,
      )
    : null;

  return (
    <div className="container-app space-y-10 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-400">
            Election results
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">
            {election?.title || results.title}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {election?.description || results.description}
          </p>
        </div>
        <Link
          to={`/elections/${results.electionId || id}`}
          className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          View election details
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400">
                Total votes
              </p>
              <p className="text-2xl font-semibold text-slate-900 dark:text-white">
                {results.totalVotes}
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-200">
              Public results
            </span>
          </div>

          <div className="mt-6 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barSize={34}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    background: "#0F172A",
                    borderRadius: "12px",
                    border: "none",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                  itemStyle={{ color: "#E2E8F0" }}
                />
                <Legend />
                <Bar dataKey="votes" name="Votes">
                  {chartData.map((entry) => (
                    <Cell
                      key={`cell-${entry.name}`}
                      fill={entry.name === winner?.name ? "#4F46E5" : "#93C5FD"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card space-y-4 p-6">
            <p className="text-xs uppercase tracking-wide text-slate-400">
              Winner highlight
            </p>
            <div className="flex items-center gap-4">
              <img
                src={winner?.avatar}
                alt={winner?.name}
                className="h-14 w-14 rounded-full object-cover"
              />
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {winner?.name}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {winner?.votes} votes
                </p>
              </div>
            </div>
            <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200">
              Winner selected based on highest vote count.
            </div>
          </div>

          <div className="card space-y-4 p-6">
            <p className="text-xs uppercase tracking-wide text-slate-400">
              Candidate breakdown
            </p>
            <div className="space-y-4">
              {enrichedCandidates.map((candidate) => {
                const percent = clampPercent(
                  candidate.percentage ?? (candidate.votes / totalVotes) * 100,
                );
                const isWinner = candidate.name === winner?.name;

                return (
                  <div key={candidate.name} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-800 dark:text-slate-100">
                        {candidate.name}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {candidate.votes} votes · {formatPercentage(percent)}
                      </span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-3 rounded-full ${
                          isWinner
                            ? "bg-gradient-to-r from-primary-600 to-sky-500"
                            : "bg-slate-300 dark:bg-slate-600"
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    {isWinner ? (
                      <span className="inline-flex rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-600 dark:bg-primary-900/30 dark:text-primary-200">
                        Winner
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Want to vote?
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Voting is open to authenticated users on eligible elections. Sign
              in to participate.
            </p>
          </div>
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="rounded-xl bg-gradient-to-r from-primary-600 to-sky-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-primary-500/30"
            >
              Go to dashboard
            </Link>
          ) : (
            <Link
              to="/login"
              className="rounded-xl bg-gradient-to-r from-primary-600 to-sky-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-primary-500/30"
            >
              Login to vote
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default Results;
