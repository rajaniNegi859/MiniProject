import mongoose from "mongoose";
import Election from "../models/Election.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

const parsePagination = (query) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const validateDates = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw ApiError.badRequest("Invalid start or end date.");
  }
  if (start >= end) {
    throw ApiError.badRequest("Start date must be before end date.");
  }
  return { start, end };
};

export const getElections = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const { status, isActive } = req.query;

  const filters = {};
  if (status === "active") filters.isActive = true;
  if (status === "ended") filters.isActive = false;
  if (typeof isActive !== "undefined") {
    filters.isActive = isActive === "true";
  }

  const [items, total] = await Promise.all([
    Election.find(filters).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Election.countDocuments(filters),
  ]);

  res.status(200).json({
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

export const getElectionById = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw ApiError.badRequest("Invalid election ID.");
  }
  const election = await Election.findById(req.params.id);
  if (!election) {
    throw ApiError.notFound("Election not found.");
  }
  res.status(200).json(election);
});

export const createElection = asyncHandler(async (req, res) => {
  const { title, description, candidates, startDate, endDate, isActive } =
    req.body;

  if (!title || !description || !Array.isArray(candidates)) {
    throw ApiError.badRequest(
      "Title, description, and candidates are required.",
    );
  }
  if (candidates.length < 2) {
    throw ApiError.badRequest("Election must have at least two candidates.");
  }

  const { start, end } = validateDates(startDate, endDate);

  const election = await Election.create({
    title,
    description,
    candidates,
    startDate: start,
    endDate: end,
    isActive: typeof isActive === "boolean" ? isActive : true,
  });

  res.status(201).json(election);
});

export const updateElection = asyncHandler(async (req, res) => {
  const election = await Election.findById(req.params.id);
  if (!election) {
    throw ApiError.notFound("Election not found.");
  }

  const { title, description, candidates, startDate, endDate, isActive } =
    req.body;

  if (title) election.title = title;
  if (description) election.description = description;
  if (Array.isArray(candidates)) {
    if (candidates.length < 2) {
      throw ApiError.badRequest("Election must have at least two candidates.");
    }
    election.candidates = candidates;
  }

  if (startDate || endDate) {
    const { start, end } = validateDates(
      startDate || election.startDate,
      endDate || election.endDate,
    );
    election.startDate = start;
    election.endDate = end;
  }

  if (typeof isActive === "boolean") {
    election.isActive = isActive;
  }

  const updated = await election.save();
  res.status(200).json(updated);
});

export const deleteElection = asyncHandler(async (req, res) => {
  const election = await Election.findById(req.params.id);
  if (!election) {
    throw ApiError.notFound("Election not found.");
  }

  await election.deleteOne();
  res.status(200).json({ message: "Election deleted successfully." });
});

export const getElectionResults = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw ApiError.badRequest("Invalid election ID.");
  }
  const election = await Election.findById(req.params.id);
  if (!election) {
    throw ApiError.notFound("Election not found.");
  }

  const totalVotes = election.candidates.reduce(
    (sum, candidate) => sum + candidate.votes,
    0,
  );
  const candidates = election.candidates.map((candidate) => ({
    name: candidate.name,
    votes: candidate.votes,
    percentage:
      totalVotes > 0
        ? Number(((candidate.votes / totalVotes) * 100).toFixed(2))
        : 0,
  }));

  res.status(200).json({
    electionId: election._id,
    title: election.title,
    totalVotes,
    candidates,
  });
});
