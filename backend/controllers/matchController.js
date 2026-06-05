const matchService = require("../services/matchService");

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
