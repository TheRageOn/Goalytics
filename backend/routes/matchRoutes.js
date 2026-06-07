const express = require("express");
const router = express.Router();

const {
  getAllMatches,
  getMatchById,
  getMatchesByGroup,
  getGroups,
  getUpcomingMatches,
  createMatch,
} = require("../controllers/matchController");

const protect = require("../middleware/authMiddleware");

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

// Admin: create a match
router.post("/", protect, createMatch);
// Admin: update a match
router.put(
  "/:id",
  protect,
  require("../controllers/matchController").updateMatch,
);
// Admin: delete a match
router.delete(
  "/:id",
  protect,
  require("../controllers/matchController").deleteMatch,
);

module.exports = router;
