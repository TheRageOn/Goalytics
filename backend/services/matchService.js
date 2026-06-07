const Match = require("../model/Match");

// Fetch matches with optional group or status filters
exports.fetchMatches = async ({ group, status } = {}) => {
  const query = {};
  if (group) query.group = group;
  if (status) query.status = status;
  return Match.find(query).sort({ matchDate: 1 }).lean();
};

// Fetch a single match by its ID
exports.fetchMatchById = async (id) => {
  return Match.findById(id).lean();
};

// Fetch upcoming matches from today forward
exports.fetchUpcomingMatches = async () => {
  return Match.find({
    matchDate: { $gte: new Date() },
    status: { $in: ["Not Started", "Live"] },
  })
    .sort({ matchDate: 1 })
    .limit(10)
    .lean();
};

// Build a list of groups and their unique teams
exports.fetchGroups = async () => {
  const matches = await Match.find().lean();
  const groupMap = {};

  matches.forEach((match) => {
    const groupName = match.group || "Unknown";
    if (!groupMap[groupName]) groupMap[groupName] = {};

    const addTeam = (team, flag) => {
      if (!team) return;
      if (!groupMap[groupName][team]) {
        groupMap[groupName][team] = flag || null;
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

// Create a new match document
exports.createMatch = async (matchData) => {
  const Match = require("../model/Match");
  const match = new Match(matchData);
  return match.save();
};

// Update a match by id
exports.updateMatch = async (id, update) => {
  const Match = require("../model/Match");
  return Match.findByIdAndUpdate(id, update, {
    new: true,
    runValidators: true,
  }).lean();
};

// Delete a match by id
exports.deleteMatch = async (id) => {
  const Match = require("../model/Match");
  const Prediction = require("../model/Prediction");
  // Delete all predictions associated with the match
  await Prediction.deleteMany({ match: id });
  return Match.findByIdAndDelete(id).lean();
};
