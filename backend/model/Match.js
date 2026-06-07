/*
 * Match Model
 * Defines the schema for matches including teams, scores, dates, and tournament stage.
 * Scores are null until match is Live or Finished.
 */

const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema(
  {
    homeTeam: {
      type: String,
      required: true,
    },

    homeTeamFlag: {
      type: String,
      required: true,
    },

    awayTeam: {
      type: String,
      required: true,
    },

    awayTeamFlag: {
      type: String,
      required: true,
    },

    matchDate: {
      type: Date,
      required: true,
    },

    venue: {
      type: String,
      required: true,
    },

    city: {
      type: String,
      required: true,
    },

    /* Group is required only for Group Stage matches */
    group: {
      type: String,
      required: function () {
        return this.stage === "Group Stage";
      },
    },

    stage: {
      type: String,
      enum: [
        "Group Stage",
        "Round of 32",
        "Round of 16",
        "Quarter final",
        "Semi Final",
        "Third Place",
        "Final",
      ],
      default: "Group Stage",
    },

    /* Scores are null until match starts */
    homeScore: {
      type: Number,
      default: null,
    },

    awayScore: {
      type: Number,
      default: null,
    },

    /* Match status: Not Started, Live, or Finished */
    status: {
      type: String,
      enum: ["Not Started", "Live", "Finished"],
      default: "Not Started",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Match", matchSchema);
