const Prediction = require("../model/Prediction");
const Match = require("../model/Match");
const User = require("../model/User");

// Create a new prediction (one per user per match enforced by unique index)
exports.createPrediction = async ({
  userId,
  matchId,
  predictedHomeScore,
  predictedAwayScore,
}) => {
  const match = await Match.findById(matchId);
  if (!match) throw new Error("Match not found");

  // Prevent predictions after match has started
  const now = new Date();
  if (match.matchDate <= now || match.status !== "Not Started") {
    const err = new Error("Cannot predict after match has started");
    err.status = 400;
    throw err;
  }

  // prevent creating duplicate prediction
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

exports.updatePrediction = async ({
  predictionId,
  userId,
  predictedHomeScore,
  predictedAwayScore,
}) => {
  const prediction = await Prediction.findById(predictionId);
  if (!prediction) throw new Error("Prediction not found");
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

  // enforce maximum 3 predictions (initial + 2 updates)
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

exports.getPredictionsForUser = async (userId) => {
  const predictions = await Prediction.find({ user: userId })
    .populate("match")
    .sort({ createdAt: -1 })
    .lean();
  return predictions.filter((p) => p.match !== null && p.match !== undefined);
};

exports.getPredictionsByMatch = async (matchId) => {
  return Prediction.find({ match: matchId })
    .populate("user", "fullName email")
    .lean();
};

// Evaluate all unevaluated predictions for a finished match and award points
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
    isEvaluated: false,
  });

  let updatedCount = 0;

  for (const p of predictions) {
    let points = 0;

    // exact score -> 10 points
    if (
      p.predictedHomeScore === actualHome &&
      p.predictedAwayScore === actualAway
    ) {
      points = 10;
    } else {
      // correct outcome -> 2 points
      const predictedDiff = p.predictedHomeScore - p.predictedAwayScore;
      const actualDiff = actualHome - actualAway;
      const predictedOutcome = Math.sign(predictedDiff);
      const actualOutcome = Math.sign(actualDiff);
      if (predictedOutcome === actualOutcome) {
        points = 2;
      }
    }

    p.pointsAwarded = points;
    p.isEvaluated = true;
    await p.save();

    // update user's totalPoints
    if (points > 0) {
      await User.findByIdAndUpdate(p.user, { $inc: { totalPoints: points } });
    }

    updatedCount++;
  }

  return { evaluated: updatedCount };
};
