/*
 * Prediction Service
 * Manages prediction creation, updates, and evaluation. Enforces prediction limits (max 3 per user per match).
 * Awards points based on prediction accuracy: 10 pts for exact score, 2 pts for correct outcome.
 */

const Prediction = require("../model/Prediction");
const Match = require("../model/Match");
const User = require("../model/User");

/* Create a prediction for a match (enforced unique index prevents duplicates) */
exports.createPrediction = async ({
  userId,
  matchId,
  predictedHomeScore,
  predictedAwayScore,
}) => {
  const match = await Match.findById(matchId);
  if (!match) throw new Error("Match not found");

  /* Prevent predictions after match has started */
  const now = new Date();
  if (match.matchDate <= now || match.status !== "Not Started") {
    const err = new Error("Cannot predict after match has started");
    err.status = 400;
    throw err;
  }

  /* Prevent duplicate predictions for same user and match */
  const existing = await Prediction.findOne({ user: userId, match: matchId });
  if (existing) {
    const err = new Error(
      "Prediction already exists for this match. Use update instead.",
    );
    err.status = 400;
    throw err;
  }

  const prediction = new Prediction({
    user: userId,
    match: matchId,
    predictedHomeScore,
    predictedAwayScore,
    predictionCount: 1,
  });

  return prediction.save();
};

/* Update a prediction before match starts (max 3 total: initial + 2 updates) */
exports.updatePrediction = async ({
  predictionId,
  userId,
  predictedHomeScore,
  predictedAwayScore,
}) => {
  const prediction = await Prediction.findById(predictionId);
  if (!prediction) throw new Error("Prediction not found");
  
  /* Verify user owns this prediction */
  if (prediction.user.toString() !== userId.toString()) {
    const err = new Error("Not authorized to update this prediction");
    err.status = 403;
    throw err;
  }

  const match = await Match.findById(prediction.match);
  const now = new Date();
  if (!match || match.matchDate <= now || match.status !== "Not Started") {
    const err = new Error("Cannot update prediction after match has started");
    err.status = 400;
    throw err;
  }

  /* Enforce maximum 3 predictions per match per user */
  const maxAttempts = 3;
  if ((prediction.predictionCount || 1) >= maxAttempts) {
    const err = new Error("No updates remaining for this prediction");
    err.status = 400;
    throw err;
  }

  prediction.predictedHomeScore = predictedHomeScore;
  prediction.predictedAwayScore = predictedAwayScore;
  prediction.predictionCount = (prediction.predictionCount || 1) + 1;

  return prediction.save();
};

/* Get all predictions made by a user */
exports.getPredictionsForUser = async (userId) => {
  const predictions = await Prediction.find({ user: userId })
    .populate("match")
    .sort({ createdAt: -1 })
    .lean();
  return predictions.filter((p) => p.match !== null && p.match !== undefined);
};

/* Get all predictions for a specific match */
exports.getPredictionsByMatch = async (matchId) => {
  return Prediction.find({ match: matchId })
    .populate("user", "fullName email")
    .lean();
};

/* Evaluate predictions for a finished match and award points */
exports.evaluatePredictionsForMatch = async (matchId) => {
  const match = await Match.findById(matchId);
  if (!match) throw new Error("Match not found");
  if (match.status !== "Finished") {
    const err = new Error("Match is not finished yet");
    err.status = 400;
    throw err;
  }

  const { homeScore: actualHome, awayScore: actualAway } = match;
  if (actualHome === null || actualAway === null) {
    const err = new Error("Match scores are not available");
    err.status = 400;
    throw err;
  }

  const predictions = await Prediction.find({
    match: matchId,
  });

  let updatedCount = 0;

  for (const p of predictions) {
    let points = 0;

    /* Award 10 points for exact score prediction */
    if (
      p.predictedHomeScore === actualHome &&
      p.predictedAwayScore === actualAway
    ) {
      points = 10;
    } else {
      /* Award 2 points for correct match outcome (win/draw/loss) */
      const predictedDiff = p.predictedHomeScore - p.predictedAwayScore;
      const actualDiff = actualHome - actualAway;
      const predictedOutcome = Math.sign(predictedDiff);
      const actualOutcome = Math.sign(actualDiff);
      if (predictedOutcome === actualOutcome) {
        points = 2;
      }
    }

    p.pointsAwarded = points;
    await p.save();

    /* Update user's total points if prediction earned points */
    if (points > 0) {
      await User.findByIdAndUpdate(p.user, { $inc: { totalPoints: points } });
    }

    updatedCount++;
  }

  return { evaluated: updatedCount };
};

/* Reset predictions and subtract points when match status reverts from Finished */
exports.resetPredictionsForMatch = async (matchId) => {
  const match = await Match.findById(matchId);
  if (!match) throw new Error("Match not found");

  const predictions = await Prediction.find({
    match: matchId,
    pointsAwarded: { $gt: 0 },
  });

  let resetCount = 0;

  for (const p of predictions) {
    /* Subtract points from user if any were awarded */
    if (p.pointsAwarded > 0) {
      const user = await User.findById(p.user);
      if (user) {
        const newTotal = Math.max(0, user.totalPoints - p.pointsAwarded);
        await User.findByIdAndUpdate(p.user, { 
          totalPoints: newTotal 
        });
      }
    }

    /* Reset the prediction */
    p.pointsAwarded = 0;
    await p.save();

    resetCount++;
  }

  return { reset: resetCount };
};
