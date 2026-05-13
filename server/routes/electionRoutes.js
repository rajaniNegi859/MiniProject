import express from "express";
import Joi from "joi";
import {
  getElections,
  getElectionById,
  getElectionResults,
  createElection,
  updateElection,
  deleteElection,
} from "../controllers/electionController.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
  if (error) {
    return res.status(400).json({
      message: "Validation error",
      details: error.details.map((detail) => detail.message),
    });
  }
  req.body = value;
  return next();
};

const candidateSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required(),
  image: Joi.string().allow("").optional(),
  description: Joi.string().trim().max(500).allow("").optional(),
});

const createElectionSchema = Joi.object({
  title: Joi.string().trim().min(3).max(160).required(),
  description: Joi.string().trim().min(10).max(1000).required(),
  candidates: Joi.array().min(2).items(candidateSchema).required(),
  startDate: Joi.date().required(),
  endDate: Joi.date().required(),
  isActive: Joi.boolean().optional(),
});

const updateElectionSchema = Joi.object({
  title: Joi.string().trim().min(3).max(160).optional(),
  description: Joi.string().trim().min(10).max(1000).optional(),
  candidates: Joi.array().min(2).items(candidateSchema).optional(),
  startDate: Joi.date().optional(),
  endDate: Joi.date().optional(),
  isActive: Joi.boolean().optional(),
}).min(1);

router.get("/", getElections);
router.get("/:id", getElectionById);
router.get("/:id/results", getElectionResults);

router.post("/", protect, adminOnly, validate(createElectionSchema), createElection);
router.put("/:id", protect, adminOnly, validate(updateElectionSchema), updateElection);
router.delete("/:id", protect, adminOnly, deleteElection);

export default router;
