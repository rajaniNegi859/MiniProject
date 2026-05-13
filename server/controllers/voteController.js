import mongoose from "mongoose";
import Election from "../models/Election.js";
import Vote from "../models/Vote.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

export const getMyVotes = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    throw ApiError.unauthorized("User not authenticated.");
  }

  const votes = await Vote.find({ user: userId })
    .select("election candidateIndex")
    .sort({ createdAt: -1 });

  res.status(200).json({
    items: votes.map((vote) => ({
      electionId: vote.election,
      candidateIndex: vote.candidateIndex,
    })),
  });
});

export const castVote = asyncHandler(async (req, res) => {
  const { electionId, candidateIndex } = req.body;
  const userId = req.user?._id;

  if (!userId) {
    throw ApiError.unauthorized("User not authenticated.");
  }

  if (!mongoose.Types.ObjectId.isValid(electionId)) {
    throw ApiError.badRequest("Invalid election ID.");
  }

  const parsedIndex = Number(candidateIndex);
  if (!Number.isInteger(parsedIndex) || parsedIndex < 0) {
    throw ApiError.badRequest("Invalid candidate index.");
  }

  const election = await Election.findById(electionId);
  if (!election) {
    throw ApiError.notFound("Election not found.");
  }

  const now = new Date();
  console.log("=== VOTE VALIDATION DEBUG ===");
console.log("now:", now);
console.log("now.toISOString():", now.toISOString());
console.log("election.isActive:", election.isActive, typeof election.isActive);
console.log("election.startDate:", election.startDate, typeof election.startDate);
console.log("election.endDate:", election.endDate, typeof election.endDate);
console.log("now < startDate:", now < election.startDate);
console.log("now > endDate:", now > election.endDate);
console.log("!election.isActive:", !election.isActive);
console.log("=== END DEBUG ===");

  if (
    !election.isActive ||
    now < election.startDate ||
    now > election.endDate
  ) {
    throw ApiError.badRequest("Election is not active.");
  }

  if (parsedIndex >= election.candidates.length) {
    throw ApiError.badRequest("Candidate index out of range.");
  }

  const existingVote = await Vote.findOne({
    user: userId,
    election: electionId,
  });
  if (existingVote) {
    throw ApiError.badRequest("You have already voted in this election.");
  }

  try {
    await Vote.create({
      user: userId,
      election: electionId,
      candidateIndex: parsedIndex,
    });

    const updatePath = `candidates.${parsedIndex}.votes`;
    const updateResult = await Election.updateOne(
      { _id: electionId },
      { $inc: { [updatePath]: 1 } }
    );

    if (updateResult.modifiedCount !== 1) {
      throw ApiError.badRequest("Unable to record vote.");
    }

    res.status(201).json({
      message: "Vote submitted successfully.",
      electionId,
      candidateIndex: parsedIndex,
    });
  } catch (error) {
    throw error;
  }
});
