const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    match: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Match",
      required: true,
    },

    predictedHomeScore: {
      type: Number,
      required: true,
      min: 0,
    },

    predictedAwayScore: {
      type: Number,
      required: true,
      min: 0,
    },

    pointsAwarded: {
      type: Number,
      default: 0,
    },

    // How many times this prediction has been created/updated by the user (max 3)
    predictionCount: {
      type: Number,
      default: 1,
    },

    isEvaluated: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

// One prediction per user per match
predictionSchema.index({ user: 1, match: 1 }, { unique: true });

module.exports = mongoose.model("Prediction", predictionSchema);
