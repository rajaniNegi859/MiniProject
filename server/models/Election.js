import mongoose from "mongoose";

const candidateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    image: { type: String, default: "" },
    description: { type: String, default: "", trim: true },
    votes: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const electionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    candidates: {
      type: [candidateSchema],
      validate: {
        validator: (value) => Array.isArray(value) && value.length >= 2,
        message: "Election must have at least two candidates.",
      },
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

electionSchema.index({ isActive: 1, startDate: 1, endDate: 1 });

const Election = mongoose.model("Election", electionSchema);

export default Election;
