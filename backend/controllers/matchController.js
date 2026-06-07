/*
 * Match Controller
 * Manages all match-related endpoints for creating, reading, updating, and deleting matches.
 * Admin endpoints validate user roles and handle auto-evaluation of predictions.
 */

const matchService = require("../services/matchService");
const protect = require("../middleware/authMiddleware");

/* Admin: Create a new match with validation of required fields and scores */
exports.createMatch = async (req, res) => {
  try {
    const user = req.user;

    if (!user || user.role !== "Admin") {
      return res.status(403).json({
        message: "Forbidden",
      });
    }

    const payload = req.body;

    const required = [
      "homeTeam",
      "awayTeam",
      "homeTeamFlag",
      "awayTeamFlag",
      "matchDate",
      "venue",
      "city",
      "stage",
    ];

    for (const field of required) {
      if (!payload[field]) {
        return res.status(400).json({
          message: `${field} is required`,
        });
      }
    }

    /* Group is required for Group Stage matches */
    if (payload.stage === "Group Stage" && !payload.group) {
      return res.status(400).json({
        message: "group is required for Group Stage matches",
      });
    }

    /* Validate match status */
    if (
      payload.status &&
      !["Not Started", "Live", "Finished"].includes(payload.status)
    ) {
      return res.status(400).json({
        message: "Invalid match status",
      });
    }

    /* Validate scores are non-negative */
    if (
      payload.homeScore !== undefined &&
      payload.homeScore !== null &&
      payload.homeScore !== "" &&
      payload.homeScore < 0
    ) {
      return res.status(400).json({
        message: "Home score cannot be negative",
      });
    }

    if (
      payload.awayScore !== undefined &&
      payload.awayScore !== null &&
      payload.awayScore !== "" &&
      payload.awayScore < 0
    ) {
      return res.status(400).json({
        message: "Away score cannot be negative",
      });
    }

    /* Set default values and parse scores based on match status */
    if (payload.status === "Live" || payload.status === "Finished") {
      payload.homeScore = (payload.homeScore !== undefined && payload.homeScore !== null && payload.homeScore !== "") ? Number(payload.homeScore) : 0;
      payload.awayScore = (payload.awayScore !== undefined && payload.awayScore !== null && payload.awayScore !== "") ? Number(payload.awayScore) : 0;
    } else {
      payload.status = "Not Started";
      payload.homeScore = null;
      payload.awayScore = null;
    }

    const created = await matchService.createMatch(payload);

    /* Auto-evaluate predictions if match is created in Finished status */
    if (created.status === "Finished") {
      try {
        const predictionService = require("../services/predictionService");
        await predictionService.evaluatePredictionsForMatch(created._id);
      } catch (evalError) {
        console.error(`Failed to auto-evaluate predictions for match ${created._id}:`, evalError.message);
      }
    }

    return res.status(201).json({
      success: true,
      data: created,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to create match",
    });
  }
};

/* Admin: Update an existing match and manage prediction evaluation/reset */
exports.updateMatch = async (req, res) => {
  try {
    const user = req.user;

    if (!user || user.role !== "Admin") {
      return res.status(403).json({
        message: "Forbidden",
      });
    }

    const { id } = req.params;
    const payload = req.body;

    /* Fetch current match to check status transitions */
    const currentMatch = await matchService.fetchMatchById(id);
    if (!currentMatch) {
      return res.status(404).json({
        message: "Match not found",
      });
    }

    /* Validate match status */
    if (
      payload.status &&
      !["Not Started", "Live", "Finished"].includes(payload.status)
    ) {
      return res.status(400).json({
        message: "Invalid match status",
      });
    }

    /* Validate scores are non-negative */
    if (
      payload.homeScore !== undefined &&
      payload.homeScore !== null &&
      payload.homeScore !== "" &&
      payload.homeScore < 0
    ) {
      return res.status(400).json({
        message: "Home score cannot be negative",
      });
    }

    if (
      payload.awayScore !== undefined &&
      payload.awayScore !== null &&
      payload.awayScore !== "" &&
      payload.awayScore < 0
    ) {
      return res.status(400).json({
        message: "Away score cannot be negative",
      });
    }

    /* Handle status and score logic: clear scores for "Not Started", set defaults for others */
    if (payload.status === "Not Started") {
      payload.homeScore = null;
      payload.awayScore = null;
    } else if (payload.status === "Live" || payload.status === "Finished") {
      if (payload.homeScore !== undefined && payload.homeScore !== null && payload.homeScore !== "") {
        payload.homeScore = Number(payload.homeScore);
      } else if (payload.homeScore === "" || payload.homeScore === null) {
        payload.homeScore = 0;
      }
      if (payload.awayScore !== undefined && payload.awayScore !== null && payload.awayScore !== "") {
        payload.awayScore = Number(payload.awayScore);
      } else if (payload.awayScore === "" || payload.awayScore === null) {
        payload.awayScore = 0;
      }
    }

    /* Detect if status is changing FROM Finished to another state */
    const isChangingFromFinished = currentMatch.status === "Finished" && 
                                   payload.status && 
                                   payload.status !== "Finished";

    const updated = await matchService.updateMatch(id, payload);

    if (!updated) {
      return res.status(404).json({
        message: "Match not found",
      });
    }

    /* Reset predictions if match reverts from Finished state */
    if (isChangingFromFinished) {
      try {
        const predictionService = require("../services/predictionService");
        const resetResult = await predictionService.resetPredictionsForMatch(id);
        console.log(`Reset ${resetResult.reset} predictions for match ${id} due to status change from Finished`);
      } catch (resetError) {
        console.error(`Failed to reset predictions for match ${id}:`, resetError.message);
      }
    }

    /* Auto-evaluate predictions if match is updated to Finished */
    if (updated.status === "Finished") {
      try {
        const predictionService = require("../services/predictionService");
        await predictionService.evaluatePredictionsForMatch(id);
      } catch (evalError) {
        console.error(`Failed to auto-evaluate predictions for match ${id}:`, evalError.message);
      }
    }

    return res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update match",
    });
  }
};

/* Admin: Delete a match and associated predictions */
exports.deleteMatch = async (req, res) => {
  try {
    const user = req.user;
    if (!user || user.role !== "Admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const { id } = req.params;
    const removed = await matchService.deleteMatch(id);
    if (!removed) {
      return res.status(404).json({ message: "Match not found" });
    }

    return res.status(200).json({ success: true, data: removed });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete match" });
  }
};

/* Get all matches with optional group or status filters */
exports.getAllMatches = async (req, res) => {
  try {
    const { group, status } = req.query;
    const matches = await matchService.fetchMatches({ group, status });

    return res.status(200).json({
      success: true,
      count: matches.length,
      data: matches,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch matches",
    });
  }
};

/* Get a single match by ID */
exports.getMatchById = async (req, res) => {
  try {
    const { id } = req.params;
    const match = await matchService.fetchMatchById(id);

    if (!match) {
      return res.status(404).json({
        message: "Match not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: match,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch match",
    });
  }
};

/* Get all matches for a specific group */
exports.getMatchesByGroup = async (req, res) => {
  try {
    const { groupName } = req.params;
    const matches = await matchService.fetchMatches({ group: groupName });

    return res.status(200).json({
      success: true,
      count: matches.length,
      data: matches,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch matches by group",
    });
  }
};

/* Get all tournament groups and their teams */
exports.getGroups = async (req, res) => {
  try {
    const groups = await matchService.fetchGroups();

    return res.status(200).json({
      success: true,
      count: groups.length,
      data: groups,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch groups",
    });
  }
};

/* Get upcoming matches from current date forward */
exports.getUpcomingMatches = async (req, res) => {
  try {
    const matches = await matchService.fetchUpcomingMatches();

    return res.status(200).json({
      success: true,
      count: matches.length,
      data: matches,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch upcoming matches",
    });
  }
};
