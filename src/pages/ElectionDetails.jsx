import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import useElections from "../hooks/useElections";
import useUI from "../hooks/useUI";
import CandidateCard from "../components/CandidateCard";
import Button from "../components/Button";
import Modal from "../components/Modal";
import Skeleton from "../components/Skeleton";
import { formatDate } from "../utils/format";

const ElectionDetails = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const {
    elections,
    loading,
    getElectionById,
    fetchElectionById,
    vote,
    hasVoted,
    userVotes,
  } = useElections();
  const { addToast } = useUI();

  const [election, setElection] = useState(null);
  const [selectedCandidateIndex, setSelectedCandidateIndex] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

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
  }, [id, elections, getElectionById, fetchElectionById]);

  const alreadyVoted = hasVoted(id);
  const votedCandidateIndex = userVotes[id];

  const handleOpenModal = () => {
    if (selectedCandidateIndex === null) {
      addToast("Select a candidate before submitting your vote.", "warning");
      return;
    }
    setIsModalOpen(true);
  };

  const handleConfirmVote = async () => {
    const result = await vote(id, selectedCandidateIndex);
    if (!result.success) {
      addToast(result.message, "error");
      setIsModalOpen(false);
      return;
    }
    addToast("Vote submitted successfully!", "success");
    setIsModalOpen(false);
  };

  if (loading) {
    return (
      <div className="container-app py-12">
        <div className="card p-6">
          <Skeleton variant="title" />
          <Skeleton className="mt-4" />
          <Skeleton className="mt-2" />
          <Skeleton className="mt-8 h-12" />
        </div>
      </div>
    );
  }

  if (!election) {
    return (
      <div className="container-app py-16">
        <div className="card p-8 text-center">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
            Election not found
          </h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            The election you are looking for does not exist or may have been
            removed.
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

  const totalVotes = election.candidates.reduce(
    (acc, candidate) => acc + candidate.votes,
    0,
  );

  return (
    <div className="container-app space-y-10 py-10">
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <div className="card space-y-4 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-400">
                  Election details
                </p>
                <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">
                  {election.title}
                </h1>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">
                {election.status}
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {election.description}
            </p>
            <div className="flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span>Start: {formatDate(election.startDate)}</span>
              <span>•</span>
              <span>End: {formatDate(election.endDate)}</span>
              <span>•</span>
              <span>{totalVotes} total votes</span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                Candidates
              </h2>
              <Link
                to={`/elections/${election.id}/results`}
                className="text-sm font-semibold text-primary-600 hover:underline"
              >
                View results →
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {election.candidates.map((candidate) => (
                <CandidateCard
                  key={candidate.id}
                  candidate={candidate}
                  onSelect={() => setSelectedCandidateIndex(candidate.index)}
                  disabled={!isAuthenticated || alreadyVoted}
                  isSelected={
                    alreadyVoted
                      ? candidate.index === votedCandidateIndex
                      : candidate.index === selectedCandidateIndex
                  }
                />
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card space-y-4 p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Voting panel
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Select one candidate and submit your vote. Voting is available for
              authenticated users and can only be submitted once.
            </p>

            {!isAuthenticated ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                You must be signed in to vote.
                <Link
                  to="/login"
                  className="ml-2 font-semibold text-primary-600 hover:underline"
                >
                  Login to vote
                </Link>
              </div>
            ) : alreadyVoted ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-900/30 dark:text-emerald-200">
                Your vote has been recorded. Thank you for participating!
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                Choose a candidate and confirm your vote. You can’t change your
                vote after submission.
              </div>
            )}

            <Button
              size="lg"
              className="w-full"
              onClick={handleOpenModal}
              disabled={!isAuthenticated || alreadyVoted}
            >
              Submit vote
            </Button>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              By voting, you agree to our election integrity policy.
            </p>
          </div>

          <div className="card space-y-4 p-6">
            <h4 className="text-base font-semibold text-slate-900 dark:text-white">
              Need assistance?
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Contact the election administrator for support, eligibility
              questions, or technical assistance.
            </p>
            <div className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
              support@votesphere.app
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirmVote}
        title="Confirm your vote"
        description="Once submitted, your vote cannot be changed. Are you sure you want to proceed?"
        confirmText="Confirm vote"
      >
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          Selected candidate:{" "}
          <span className="font-semibold text-slate-900 dark:text-white">
            {election.candidates.find(
              (candidate) => candidate.index === selectedCandidateIndex,
            )?.name || "—"}
          </span>
        </div>
      </Modal>
    </div>
  );
};

export default ElectionDetails;
