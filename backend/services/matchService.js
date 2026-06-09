/*
 * Match Service
 * Handles match data retrieval, creation, updates, and deletion.
 * Builds group structures from match data for tournament grouping.
 */

const Match = require("../model/Match");

/* Get matches with optional filters by group or status */
exports.fetchMatches = async ({ group, status } = {}) => {
  const query = {};
  if (group) query.group = group;
  if (status) query.status = status;
  return Match.find(query).sort({ matchDate: 1 }).lean();
};

/* Get a single match by ID */
exports.fetchMatchById = async (id) => {
  return Match.findById(id).lean();
};

/* Get upcoming matches from today forward (max 10) */
exports.fetchUpcomingMatches = async () => {
  return Match.find({
    matchDate: { $gte: new Date() },
    status: { $in: ["Not Started", "Live"] },
  })
    .sort({ matchDate: 1 })
    .limit(10)
    .lean();
};

/* Build tournament groups from Group Stage matches only */
exports.fetchGroups = async () => {
  const matches = await Match.find({ stage: "Group Stage" }).lean();
  const groupMap = {};

  matches.forEach((match) => {
    /* Skip matches with no group assigned */
    if (!match.group) return;

    if (!groupMap[match.group]) groupMap[match.group] = {};

    /* Add team to group if not already present */
    const addTeam = (team, flag) => {
      if (!team) return;
      if (!groupMap[match.group][team]) {
        groupMap[match.group][team] = flag || null;
      }
    };

    addTeam(match.homeTeam, match.homeTeamFlag);
    addTeam(match.awayTeam, match.awayTeamFlag);
  });

  return Object.keys(groupMap)
    .sort()
    .map((groupName) => ({
      group: groupName,
      teams: Object.entries(groupMap[groupName])
        .sort(([teamA], [teamB]) => teamA.localeCompare(teamB))
        .map(([name, flag]) => ({ name, flag })),
    }));
};

/* Create a new match */
exports.createMatch = async (matchData) => {
  const Match = require("../model/Match");
  const match = new Match(matchData);
  return match.save();
};

/* Update a match by ID */
exports.updateMatch = async (id, update) => {
  const Match = require("../model/Match");
  return Match.findByIdAndUpdate(id, update, {
    new: true,
    runValidators: true,
  }).lean();
};

/* Delete a match and cascade delete associated predictions */
exports.deleteMatch = async (id) => {
  const Match = require("../model/Match");
  const Prediction = require("../model/Prediction");
  /* Delete all predictions for this match */
  await Prediction.deleteMany({ match: id });
  return Match.findByIdAndDelete(id).lean();
};
