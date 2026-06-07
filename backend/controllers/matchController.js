const matchService = require("../services/matchService");

const protect = require("../middleware/authMiddleware");

// Admin-only: create a new match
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

    //Group is only required for Group Stage matches
    if (payload.stage === "Group Stage" && !payload.group) {
      return res.status(400).json({
        message: "group is required for Group Stage matches",
      });
    }

    // Validate status if provided
    if (
      payload.status &&
      !["Not Started", "Live", "Finished"].includes(payload.status)
    ) {
      return res.status(400).json({
        message: "Invalid match status",
      });
    }

    // Validate scores if provided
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

    // Default values / parsing
    if (payload.status === "Live" || payload.status === "Finished") {
      payload.homeScore = (payload.homeScore !== undefined && payload.homeScore !== null && payload.homeScore !== "") ? Number(payload.homeScore) : 0;
      payload.awayScore = (payload.awayScore !== undefined && payload.awayScore !== null && payload.awayScore !== "") ? Number(payload.awayScore) : 0;
    } else {
      payload.status = "Not Started";
      payload.homeScore = null;
      payload.awayScore = null;
    }

    const created = await matchService.createMatch(payload);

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

// Admin: update match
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

    // Validate status if provided
    if (
      payload.status &&
      !["Not Started", "Live", "Finished"].includes(payload.status)
    ) {
      return res.status(400).json({
        message: "Invalid match status",
      });
    }

    // Validate scores if provided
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

    // Handle status and score logic for updates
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

    const updated = await matchService.updateMatch(id, payload);

    if (!updated) {
      return res.status(404).json({
        message: "Match not found",
      });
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

// Admin: delete match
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

// Return all matches with optional filters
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

// Return a single match by ID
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

// Return all matches for a specific group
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

// Return groups and their teams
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

// Return upcoming matches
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
