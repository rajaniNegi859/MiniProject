import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import useElections from "../hooks/useElections";
import useUI from "../hooks/useUI";
import useAuth from "../hooks/useAuth";
import InputField from "../components/InputField";
import Button from "../components/Button";
import Skeleton from "../components/Skeleton";
import api from "../services/api";

const Admin = () => {
  const { elections, loading, fetchElections } = useElections();
  const { addToast } = useUI();
  const { user, isAuthenticated } = useAuth();

  const [formValues, setFormValues] = useState({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
    isActive: true,
  });
  const [candidates, setCandidates] = useState([
    { name: "", description: "", image: "" },
    { name: "", description: "", image: "" },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const stats = useMemo(() => {
    const active = elections.filter(
      (election) => election.status === "Active",
    ).length;
    const completed = elections.filter(
      (election) => election.status === "Ended",
    ).length;
    return {
      total: elections.length,
      active,
      completed,
    };
  }, [elections]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleCandidateChange = (index, field, value) => {
    setCandidates((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const addCandidate = () => {
    setCandidates((prev) => [
      ...prev,
      { name: "", description: "", image: "" },
    ]);
  };

  const removeCandidate = (index) => {
    if (candidates.length <= 2) {
      addToast("You need at least two candidates.", "warning");
      return;
    }
    setCandidates((prev) => prev.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    if (!formValues.title.trim() || !formValues.description.trim()) {
      addToast("Please provide an election title and description.", "error");
      return false;
    }
    if (!formValues.startDate || !formValues.endDate) {
      addToast("Please provide both start and end dates.", "error");
      return false;
    }
    const startDate = new Date(formValues.startDate);
    const endDate = new Date(formValues.endDate);
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      addToast("Please provide valid start and end dates.", "error");
      return false;
    }
    if (startDate >= endDate) {
      addToast("End date must be after start date.", "error");
      return false;
    }
    if (candidates.some((candidate) => !candidate.name.trim())) {
      addToast("Please complete all candidate names.", "error");
      return false;
    }
    return true;
  };

  const handleCreateElection = async (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      await api.post("/elections", {
        title: formValues.title,
        description: formValues.description,
        startDate: formValues.startDate,
        endDate: formValues.endDate,
        isActive: formValues.isActive,
        candidates: candidates.map((candidate) => ({
          name: candidate.name,
          description: candidate.description,
          image: candidate.image,
        })),
      });
      addToast("Election created successfully.", "success");
      setFormValues({
        title: "",
        description: "",
        startDate: "",
        endDate: "",
        isActive: true,
      });
      setCandidates([
        { name: "", description: "", image: "" },
        { name: "", description: "", image: "" },
      ]);
      await fetchElections();
    } catch (error) {
      const message =
        error?.response?.data?.message || "Unable to create election.";
      const details = error?.response?.data?.details;
      const detailText = Array.isArray(details) ? details.join(" ") : "";
      addToast(detailText ? `${message} ${detailText}` : message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (election) => {
    setActionLoading(true);
    try {
      await api.put(`/elections/${election.id}`, {
        isActive: !election.isActive,
      });
      addToast(
        `Election ${!election.isActive ? "activated" : "closed"} successfully.`,
        "success",
      );
      await fetchElections();
    } catch (error) {
      addToast(
        error?.response?.data?.message || "Unable to update election.",
        "error",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (electionId) => {
    setActionLoading(true);
    try {
      await api.delete(`/elections/${electionId}`);
      addToast("Election deleted.", "success");
      await fetchElections();
    } catch (error) {
      addToast(
        error?.response?.data?.message || "Unable to delete election.",
        "error",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleCloseAll = async () => {
    const active = elections.filter((election) => election.isActive);
    if (!active.length) {
      addToast("No active elections to close.", "info");
      return;
    }
    setActionLoading(true);
    try {
      await Promise.all(
        active.map((election) =>
          api.put(`/elections/${election.id}`, { isActive: false }),
        ),
      );
      addToast("All active elections have been closed.", "success");
      await fetchElections();
    } catch (error) {
      addToast("Unable to close all elections.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportCsv = () => {
    if (!elections.length) {
      addToast("No elections available to export.", "info");
      return;
    }
    const headers = [
      "title",
      "description",
      "status",
      "startDate",
      "endDate",
      "candidates",
    ];
    const rows = elections.map((election) => [
      `"${election.title.replace(/"/g, '""')}"`,
      `"${election.description.replace(/"/g, '""')}"`,
      election.status,
      election.startDate,
      election.endDate,
      `"${election.candidates
        .map((c) => c.name)
        .join(" | ")
        .replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((row) => row.join(","))].join(
      "\n",
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "elections.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-400">
            Admin panel
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">
            Election management
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Create new elections, manage active cycles, and monitor results from
            a single dashboard.
          </p>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Signed in as {isAuthenticated ? user?.email : "Guest"}.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            onClick={fetchElections}
            isLoading={loading}
          >
            Refresh data
          </Button>
          <Button variant="secondary" onClick={handleExportCsv}>
            Export CSV
          </Button>
        </div>
      </div>

      <section className="grid gap-6 md:grid-cols-3">
        {[
          {
            label: "Total elections",
            value: stats.total,
            accent: "from-primary-600 to-sky-500",
          },
          {
            label: "Active elections",
            value: stats.active,
            accent: "from-emerald-500 to-teal-400",
          },
          {
            label: "Completed elections",
            value: stats.completed,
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
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            Create a new election
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Add election metadata and candidate profiles. Requires admin
            credentials.
          </p>

          <form className="mt-6 space-y-5" onSubmit={handleCreateElection}>
            <InputField
              label="Election title"
              name="title"
              value={formValues.title}
              onChange={handleChange}
              placeholder="e.g. 2025 Student Council"
              required
            />
            <InputField
              label="Description"
              name="description"
              value={formValues.description}
              onChange={handleChange}
              placeholder="Briefly describe the election scope"
              required
            />
            <div className="grid gap-4 md:grid-cols-2">
              <InputField
                label="Start date"
                name="startDate"
                type="date"
                value={formValues.startDate}
                onChange={handleChange}
                required
              />
              <InputField
                label="End date"
                name="endDate"
                type="date"
                value={formValues.endDate}
                onChange={handleChange}
                required
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <input
                type="checkbox"
                name="isActive"
                checked={formValues.isActive}
                onChange={handleChange}
                className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
              Election is active
            </label>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Candidates
                </h3>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={addCandidate}
                >
                  Add candidate
                </Button>
              </div>
              <div className="space-y-4">
                {candidates.map((candidate, index) => (
                  <div
                    key={index}
                    className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs uppercase text-slate-400">
                        Candidate {index + 1}
                      </p>
                      <button
                        type="button"
                        className="text-xs font-semibold text-red-500 hover:underline"
                        onClick={() => removeCandidate(index)}
                      >
                        Remove
                      </button>
                    </div>
                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                      <InputField
                        label="Name"
                        value={candidate.name}
                        onChange={(event) =>
                          handleCandidateChange(
                            index,
                            "name",
                            event.target.value,
                          )
                        }
                        placeholder="Candidate name"
                        required
                      />
                      <InputField
                        label="Image URL"
                        value={candidate.image}
                        onChange={(event) =>
                          handleCandidateChange(
                            index,
                            "image",
                            event.target.value,
                          )
                        }
                        placeholder="https://example.com/photo.jpg"
                      />
                      <InputField
                        label="Description"
                        value={candidate.description}
                        onChange={(event) =>
                          handleCandidateChange(
                            index,
                            "description",
                            event.target.value,
                          )
                        }
                        placeholder="Short bio or platform"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button type="submit" size="lg" isLoading={submitting}>
                Create election
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={handleCloseAll}
              >
                Close active elections
              </Button>
            </div>
          </form>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Admin checklist
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-start gap-2">
                <span className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                Verify voter eligibility list before launch.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                Publish candidate profiles and voting window.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                Monitor engagement in real time.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                Close election and archive results.
              </li>
            </ul>
          </div>

          <div className="card p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Quick actions
            </h3>
            <div className="mt-4 flex flex-col gap-3">
              <Button
                variant="secondary"
                onClick={fetchElections}
                isLoading={loading}
              >
                Sync elections
              </Button>
              <Button variant="secondary" onClick={handleExportCsv}>
                Download elections report
              </Button>
              <Button
                variant="danger"
                onClick={handleCloseAll}
                isLoading={actionLoading}
              >
                Close active elections
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="card overflow-hidden p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400">
              Manage elections
            </p>
            <h2 className="mt-2 text-xl font-semibold text-slate-900 dark:text-white">
              Active and completed elections
            </h2>
          </div>
          <Button
            variant="secondary"
            onClick={fetchElections}
            isLoading={loading}
          >
            Refresh list
          </Button>
        </div>

        <div className="mt-6 overflow-x-auto">
          {loading ? (
            <div className="space-y-3">
              <Skeleton variant="title" />
              <Skeleton />
              <Skeleton />
            </div>
          ) : elections.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              No elections available yet. Create your first election to get
              started.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-slate-400">
                <tr>
                  <th className="py-3 pr-4">Election</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Candidates</th>
                  <th className="py-3 pr-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {elections.map((election) => (
                  <tr
                    key={election.id}
                    className="text-slate-700 dark:text-slate-200"
                  >
                    <td className="py-4 pr-4">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {election.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {election.description}
                      </p>
                    </td>
                    <td className="py-4 pr-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          election.isActive
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200"
                            : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        }`}
                      >
                        {election.isActive ? "Active" : "Ended"}
                      </span>
                    </td>
                    <td className="py-4 pr-4 text-xs text-slate-500 dark:text-slate-400">
                      {election.candidates.length} candidates
                    </td>
                    <td className="py-4 pr-4">
                      <div className="flex flex-wrap gap-2">
                        <Link
                          to={`/elections/${election.id}/results`}
                          className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
                        >
                          Results
                        </Link>
                        <button
                          type="button"
                          className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
                          onClick={() => handleToggleActive(election)}
                          disabled={actionLoading}
                        >
                          {election.isActive ? "Close" : "Reopen"}
                        </button>
                        <button
                          type="button"
                          className="rounded-lg bg-red-500 px-3 py-1 text-xs font-semibold text-white transition hover:bg-red-600"
                          onClick={() => handleDelete(election.id)}
                          disabled={actionLoading}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
};

export default Admin;
