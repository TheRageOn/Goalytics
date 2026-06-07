/*
 * Match Routes
 * Public endpoints for retrieving matches, groups, and upcoming games.
 * Admin endpoints for creating, updating, and deleting matches (protected).
 */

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

/* GET - All matches with optional group/status filters (public) */
router.get("/", getAllMatches);

/* GET - Upcoming matches (public) */
router.get("/upcoming", getUpcomingMatches);

/* GET - Tournament groups with teams (public) */
router.get("/groups", getGroups);

/* GET - Matches for a specific group (public) */
router.get("/group/:groupName", getMatchesByGroup);

/* GET - Single match by ID (public) */
router.get("/:id", getMatchById);

/* POST - Create a match (admin only) */
router.post("/", protect, createMatch);

/* PUT - Update a match (admin only) */
router.put(
  "/:id",
  protect,
  require("../controllers/matchController").updateMatch,
);

/* DELETE - Delete a match (admin only) */
router.delete(
  "/:id",
  protect,
  require("../controllers/matchController").deleteMatch,
);

module.exports = router;
