const express = require("express");
const router = express.Router();

const {
  getAllMatches,
  getMatchById,
  getMatchesByGroup,
  getGroups,
  getUpcomingMatches,
} = require("../controllers/matchController");

// Fetch all matches with optional filters
router.get("/", getAllMatches);

// Fetch upcoming matches
router.get("/upcoming", getUpcomingMatches);

// Fetch groups with team lists
router.get("/groups", getGroups);

// Fetch matches for one group
router.get("/group/:groupName", getMatchesByGroup);

// Fetch a single match by ID
router.get("/:id", getMatchById);

module.exports = router;
