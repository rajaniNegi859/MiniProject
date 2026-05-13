import React from "react";

const CandidateCard = ({
  candidate,
  isSelected = false,
  onSelect,
  disabled = false,
  showVotes = false,
}) => {
  return (
    <button
      type="button"
      onClick={() => {
        if (disabled) return;
        onSelect?.(candidate);
      }}
      disabled={disabled}
      className={`card flex w-full flex-col gap-4 p-5 text-left transition-all duration-300 ${
        disabled ? "opacity-70" : "hover:-translate-y-1"
      } ${isSelected ? "ring-2 ring-primary-500" : ""}`}
    >
      <div className="flex items-center gap-4">
        <img
          src={candidate.avatar}
          alt={candidate.name}
          className="h-12 w-12 rounded-full object-cover"
        />
        <div>
          <h4 className="text-base font-semibold text-slate-900 dark:text-white">
            {candidate.name}
          </h4>
          {showVotes ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {candidate.votes} votes
            </p>
          ) : null}
        </div>
      </div>

      <p className="text-sm text-slate-600 dark:text-slate-300">
        {candidate.description}
      </p>

      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <div className="inline-flex items-center gap-2">
          <span
            className={`h-4 w-4 rounded-full border-2 ${
              isSelected
                ? "border-primary-600 bg-primary-600 shadow shadow-primary-500/40"
                : "border-slate-300 dark:border-slate-700"
            }`}
          />
          <span>{isSelected ? "Selected" : "Tap to select"}</span>
        </div>
        {disabled ? (
          <span className="rounded-full bg-slate-100 px-2 py-1 font-medium dark:bg-slate-800">
            Voting locked
          </span>
        ) : null}
      </div>
    </button>
  );
};

export default CandidateCard;
