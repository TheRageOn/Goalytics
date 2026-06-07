/*
 * Prediction Model
 * Defines prediction schema with score predictions, points awarded, and update tracking.
 * Enforces one prediction per user per match via unique index.
 */

const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema(
  {
    /* Reference to the user making the prediction */
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    /* Reference to the match being predicted */
    match: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Match",
      required: true,
    },

    /* Predicted home team score */
    predictedHomeScore: {
      type: Number,
      required: true,
      min: 0,
    },

    /* Predicted away team score */
    predictedAwayScore: {
      type: Number,
      required: true,
      min: 0,
    },

    /* Points awarded after match evaluation (0 if not yet evaluated) */
    pointsAwarded: {
      type: Number,
      default: 0,
    },

    /* Track update count: initial + 2 allowed updates (max 3 total) */
    predictionCount: {
      type: Number,
      default: 1,
    },
  },
  {
    timestamps: true,
  },
);

/* Enforce one prediction per user per match */
predictionSchema.index({ user: 1, match: 1 }, { unique: true });

module.exports = mongoose.model("Prediction", predictionSchema);
