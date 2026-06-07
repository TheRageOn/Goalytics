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

    homeScore: {
      type: Number,
      default: null,
    },

    awayScore: {
      type: Number,
      default: null,
    },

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
