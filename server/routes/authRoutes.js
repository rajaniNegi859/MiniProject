import express from "express";
import { register, login, me } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { registerSchema, loginSchema, validate } from "../utils/validation.js";

const router = express.Router();

const validateBody = (schema) => (req, res, next) => {
  const { error, value } = validate(schema, req.body);
  if (error) {
    return res.status(400).json(error);
  }
  req.body = value;
  return next();
};

router.post("/register", validateBody(registerSchema), register);
router.post("/login", validateBody(loginSchema), login);
router.get("/me", protect, me);

export default router;
