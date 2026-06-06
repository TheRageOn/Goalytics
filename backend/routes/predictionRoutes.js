const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createPrediction,
  updatePrediction,
  getUserPredictions,
  getPredictionsByMatch,
  evaluateMatchPredictions,
} = require("../controllers/predictionController");

// Create a prediction (must be authenticated)
router.post("/", protect, createPrediction);

// Update an existing prediction (owner only, before match starts)
router.put("/:id", protect, updatePrediction);

// Get current user's predictions
router.get("/user/me", protect, getUserPredictions);

// Get all predictions for a match
router.get("/match/:matchId", protect, getPredictionsByMatch);

// Evaluate predictions for a finished match (could be protected/admin)
router.post("/evaluate/:matchId", protect, evaluateMatchPredictions);

module.exports = router;
