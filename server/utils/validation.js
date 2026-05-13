import Joi from "joi";

export const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().trim().email().required(),
  password: Joi.string().min(6).max(128).required(),
});

export const loginSchema = Joi.object({
  email: Joi.string().trim().email().required(),
  password: Joi.string().min(6).max(128).required(),
});

export const candidateSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required(),
  image: Joi.string().uri().allow("").optional(),
  description: Joi.string().trim().max(500).allow("").optional(),
  votes: Joi.number().integer().min(0).optional(),
});

export const createElectionSchema = Joi.object({
  title: Joi.string().trim().min(3).max(160).required(),
  description: Joi.string().trim().min(10).max(1000).required(),
  candidates: Joi.array().items(candidateSchema).min(2).required(),
  startDate: Joi.date().iso().required(),
  endDate: Joi.date().iso().required(),
  isActive: Joi.boolean().optional(),
});

export const updateElectionSchema = Joi.object({
  title: Joi.string().trim().min(3).max(160).optional(),
  description: Joi.string().trim().min(10).max(1000).optional(),
  candidates: Joi.array().items(candidateSchema).min(2).optional(),
  startDate: Joi.date().iso().optional(),
  endDate: Joi.date().iso().optional(),
  isActive: Joi.boolean().optional(),
}).min(1);

export const voteSchema = Joi.object({
  electionId: Joi.string().trim().required(),
  candidateIndex: Joi.number().integer().min(0).required(),
});

export const validate = (schema, payload) => {
  const { error, value } = schema.validate(payload, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (!error) {
    return { value };
  }

  return {
    error: {
      message: "Validation failed",
      details: error.details.map((detail) => detail.message),
    },
  };
};

export const validateRequest = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    return res.status(400).json({
      message: "Validation failed",
      details: error.details.map((detail) => detail.message),
    });
  }

  req.body = value;
  return next();
};
