import express from "express";
import { castVote, getMyVotes } from "../controllers/voteController.js";
import { protect } from "../middleware/auth.js";
import { voteSchema, validate } from "../utils/validation.js";

const router = express.Router();

const validateVote = (req, res, next) => {
  const { error, value } = validate(voteSchema, req.body);
  if (error) {
    return res.status(400).json(error);
  }
  req.body = value;
  return next();
};

router.get("/me", protect, getMyVotes);
router.post("/", protect, validateVote, castVote);

export default router;
