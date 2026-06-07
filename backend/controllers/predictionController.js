/*
 * Prediction Controller
 * Handles prediction creation, updates, retrieval, and evaluation for match outcomes.
 * Enforces prediction limits (max 3 per user per match) and score-based point awarding.
 */

const predictionService = require("../services/predictionService");

/* Create a new prediction for a match before it starts */
exports.createPrediction = async (req, res) => {
  try {
    const userId = req.user._id;
    const { matchId, predictedHomeScore, predictedAwayScore } = req.body;

    const prediction = await predictionService.createPrediction({
      userId,
      matchId,
      predictedHomeScore,
      predictedAwayScore,
    });

    return res.status(201).json({ success: true, data: prediction });
  } catch (error) {
    const status = error.status || 500;
    return res
      .status(status)
      .json({ message: error.message || "Failed to create prediction" });
  }
};

/* Update prediction before match starts (max 3 total predictions per user per match) */
exports.updatePrediction = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;
    const { predictedHomeScore, predictedAwayScore } = req.body;

    const updated = await predictionService.updatePrediction({
      predictionId: id,
      userId,
      predictedHomeScore,
      predictedAwayScore,
    });

    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    const status = error.status || 500;
    return res
      .status(status)
      .json({ message: error.message || "Failed to update prediction" });
  }
};

/* Get all predictions made by the authenticated user */
exports.getUserPredictions = async (req, res) => {
  try {
    const userId = req.user._id;
    const predictions = await predictionService.getPredictionsForUser(userId);
    return res
      .status(200)
      .json({ success: true, count: predictions.length, data: predictions });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch predictions" });
  }
};

/* Get all predictions for a specific match */
exports.getPredictionsByMatch = async (req, res) => {
  try {
    const { matchId } = req.params;
    const predictions = await predictionService.getPredictionsByMatch(matchId);
    return res
      .status(200)
      .json({ success: true, count: predictions.length, data: predictions });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to fetch predictions for match" });
  }
};

/* Evaluate all predictions for a finished match and award points to users */
exports.evaluateMatchPredictions = async (req, res) => {
  try {
    const { matchId } = req.params;
    const result = await predictionService.evaluatePredictionsForMatch(matchId);
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    const status = error.status || 500;
    return res
      .status(status)
      .json({ message: error.message || "Failed to evaluate predictions" });
  }
};
