/*
 * Prediction Routes
 * User endpoints for creating and updating predictions (protected).
 * Evaluation and retrieval endpoints for match predictions.
 */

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

/* POST - Create a prediction (authenticated) */
router.post("/", protect, createPrediction);

/* PUT - Update a prediction before match starts (authenticated, owner only) */
router.put("/:id", protect, updatePrediction);

/* GET - Get current user's predictions (authenticated) */
router.get("/user/me", protect, getUserPredictions);

/* GET - Get all predictions for a match (authenticated) */
router.get("/match/:matchId", protect, getPredictionsByMatch);

/* POST - Evaluate predictions for finished match (authenticated) */
router.post("/evaluate/:matchId", protect, evaluateMatchPredictions);

module.exports = router;
