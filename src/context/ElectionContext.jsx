import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import api from "../services/api";
import { AuthContext } from "./AuthContext";

export const ElectionContext = createContext(null);

const normalizeElection = (election) => {
  const candidates =
    election.candidates?.map((candidate, index) => ({
      id: `${election._id}-${index}`,
      index,
      name: candidate.name,
      avatar:
        candidate.image ||
        `https://i.pravatar.cc/150?u=${encodeURIComponent(candidate.name)}`,
      description: candidate.description || "",
      votes: candidate.votes ?? 0,
    })) || [];

  return {
    id: election._id,
    title: election.title,
    description: election.description,
    status: election.isActive ? "Active" : "Ended",
    startDate: election.startDate,
    endDate: election.endDate,
    isActive: election.isActive,
    candidates,
  };
};

export const ElectionProvider = ({ children }) => {
  const [elections, setElections] = useState([]);
  const [userVotes, setUserVotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [resultsByElection, setResultsByElection] = useState({});
  const [resultsLoading, setResultsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { isAuthenticated, authLoading } = useContext(AuthContext);
  const hasFetchedRef = useRef(false);

  const fetchElections = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get("/elections");
      const items = Array.isArray(data?.items) ? data.items : [];
      setElections(items.map(normalizeElection));
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to load elections. Please try again.",
      );
      setElections([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    fetchElections();
  }, [fetchElections]);

  const fetchUserVotes = useCallback(async () => {
    try {
      const { data } = await api.get("/vote/me");
      const items = Array.isArray(data?.items) ? data.items : [];
      const map = items.reduce((acc, item) => {
        acc[String(item.electionId)] = item.candidateIndex;
        return acc;
      }, {});
      setUserVotes(map);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        message:
          err?.response?.data?.message ||
          "Unable to load vote history. Please try again.",
      };
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      setUserVotes({});
      return;
    }
    fetchUserVotes();
  }, [authLoading, isAuthenticated, fetchUserVotes]);

  const fetchElectionById = useCallback(
    async (id) => {
      const existing = elections.find((election) => election.id === id);
      if (existing) return existing;

      try {
        const { data } = await api.get(`/elections/${id}`);
        const normalized = normalizeElection(data);
        setElections((prev) => {
          if (prev.some((item) => item.id === normalized.id)) return prev;
          return [normalized, ...prev];
        });
        return normalized;
      } catch (err) {
        return null;
      }
    },
    [elections],
  );

  const getElectionById = useCallback(
    (id) => elections.find((election) => election.id === id),
    [elections],
  );

  const hasVoted = useCallback(
    (electionId) => Boolean(userVotes[electionId]),
    [userVotes],
  );

  const vote = useCallback(
    async (electionId, candidateIndex) => {
      if (userVotes[electionId]) {
        return {
          success: false,
          message: "You have already voted in this election.",
        };
      }

      try {
        await api.post("/vote", {
          electionId,
          candidateIndex,
        });

        setElections((prev) =>
          prev.map((election) => {
            if (election.id !== electionId) return election;

            const updatedCandidates = election.candidates.map((candidate) => {
              if (candidate.index !== candidateIndex) return candidate;
              return { ...candidate, votes: candidate.votes + 1 };
            });

            return { ...election, candidates: updatedCandidates };
          }),
        );

        setUserVotes((prev) => ({
          ...prev,
          [electionId]: candidateIndex,
        }));

        return { success: true };
      } catch (err) {
        return {
          success: false,
          message:
            err?.response?.data?.message ||
            "Unable to submit vote. Please try again.",
        };
      }
    },
    [userVotes],
  );

  const fetchResults = useCallback(async (electionId) => {
    setResultsLoading(true);
    try {
      const { data } = await api.get(`/elections/${electionId}/results`);
      setResultsByElection((prev) => ({
        ...prev,
        [electionId]: data,
      }));
      return { success: true, data };
    } catch (err) {
      return {
        success: false,
        message:
          err?.response?.data?.message ||
          "Unable to load results. Please try again.",
      };
    } finally {
      setResultsLoading(false);
    }
  }, []);

  const getUserElections = useCallback(() => {
    return elections.filter((election) => userVotes[election.id] !== undefined);
  }, [elections, userVotes]);

  const value = useMemo(
    () => ({
      elections,
      loading,
      error,
      userVotes,
      resultsByElection,
      resultsLoading,
      fetchElections,
      fetchUserVotes,
      fetchElectionById,
      vote,
      hasVoted,
      getElectionById,
      fetchResults,
      getUserElections,
    }),
    [
      elections,
      loading,
      error,
      userVotes,
      resultsByElection,
      resultsLoading,
      fetchElections,
      fetchUserVotes,
      fetchElectionById,
      vote,
      hasVoted,
      getElectionById,
      fetchResults,
      getUserElections,
    ],
  );

  return (
    <ElectionContext.Provider value={value}>
      {children}
    </ElectionContext.Provider>
  );
};
