const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    budget: { type: Number, required: true },
    status: { type: String, enum: ["open", "closed"], default: "open" },
    applications: [
      {
        influencerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        status: {
          type: String,
          enum: [
            "applied",
            "hired",
            "influencer_completed",
            "completed",
            "rejected",
          ],
          default: "applied",
        },
        // Add this to track the rating left by the company
        ratingGiven: { type: Number, default: 0 },
        appliedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("Job", jobSchema);
