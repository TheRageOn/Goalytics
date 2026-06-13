/**
 * Mock Data for Development/Design Preview
 * Use this when MongoDB is not available
 */

export const mockUser = {
  _id: "mock-user-123",
  name: "Alex Martinez",
  email: "alex@example.com",
  points: 2450,
  role: "user",
};

export const mockDashboardStats = {
  totalPoints: 2450,
  predictionsMade: 28,
  finishedPredictions: 15,
  userRank: 42,
  currentUser: {
    _id: "mock-user-123",
    name: "Alex Martinez",
    points: 2450,
  },
  topUsers: [
    {
      _id: "user-1",
      name: "Sarah Johnson",
      points: 4850,
    },
    {
      _id: "user-2",
      name: "Michael Chen",
      points: 4620,
    },
    {
      _id: "user-3",
      name: "Emma Williams",
      points: 4390,
    },
    {
      _id: "mock-user-123",
      name: "Alex Martinez",
      points: 2450,
    },
    {
      _id: "user-5",
      name: "David Brown",
      points: 2180,
    },
  ],
  upcomingMatch: {
    _id: "match-upcoming-1",
    homeTeam: "Brazil",
    awayTeam: "Argentina",
    homeTeamFlag: "🇧🇷",
    awayTeamFlag: "🇦🇷",
    group: "Group A",
    matchDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days from now
    status: "upcoming",
  },
};

export const mockMatches = [
  // Live matches
  {
    _id: "match-live-1",
    homeTeam: "France",
    awayTeam: "England",
    homeTeamFlag: "🇫🇷",
    awayTeamFlag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    group: "Group A",
    venue: "MetLife Stadium",
    city: "New York",
    matchDate: new Date(Date.now() - 45 * 60 * 1000).toISOString(), // Started 45 mins ago
    homeScore: 1,
    awayScore: 1,
    status: "Live",
    elapsed: 45,
  },
  // Upcoming matches
  {
    _id: "match-1",
    homeTeam: "USA",
    awayTeam: "Mexico",
    homeTeamFlag: "🇺🇸",
    awayTeamFlag: "🇲🇽",
    group: "Group C",
    venue: "Rose Bowl",
    city: "Los Angeles",
    matchDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
    status: "Not Started",
  },
  {
    _id: "match-2",
    homeTeam: "Canada",
    awayTeam: "Uruguay",
    homeTeamFlag: "🇨🇦",
    awayTeamFlag: "🇺🇾",
    group: "Group B",
    venue: "BMO Field",
    city: "Toronto",
    matchDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: "Not Started",
  },
  {
    _id: "match-upcoming-1",
    homeTeam: "Brazil",
    awayTeam: "Argentina",
    homeTeamFlag: "🇧🇷",
    awayTeamFlag: "🇦🇷",
    group: "Group A",
    venue: "Azteca Stadium",
    city: "Mexico City",
    matchDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    status: "Not Started",
  },
  {
    _id: "match-upcoming-2",
    homeTeam: "Portugal",
    awayTeam: "Netherlands",
    homeTeamFlag: "🇵🇹",
    awayTeamFlag: "🇳🇱",
    group: "Group D",
    venue: "Mercedes-Benz Stadium",
    city: "Atlanta",
    matchDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
    status: "Not Started",
  },
  {
    _id: "match-upcoming-3",
    homeTeam: "Italy",
    awayTeam: "Croatia",
    homeTeamFlag: "🇮🇹",
    awayTeamFlag: "🇭🇷",
    group: "Group B",
    venue: "Levi's Stadium",
    city: "San Francisco",
    matchDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    status: "Not Started",
  },
  // Finished matches
  {
    _id: "match-3",
    homeTeam: "Spain",
    awayTeam: "Germany",
    homeTeamFlag: "🇪🇸",
    awayTeamFlag: "🇩🇪",
    group: "Group D",
    venue: "Hard Rock Stadium",
    city: "Miami",
    matchDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    homeScore: 2,
    awayScore: 1,
    status: "Finished",
  },
  {
    _id: "match-finished-1",
    homeTeam: "Belgium",
    awayTeam: "Colombia",
    homeTeamFlag: "🇧🇪",
    awayTeamFlag: "🇨🇴",
    group: "Group C",
    venue: "SoFi Stadium",
    city: "Los Angeles",
    matchDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    homeScore: 3,
    awayScore: 2,
    status: "Finished",
  },
  {
    _id: "match-finished-2",
    homeTeam: "Japan",
    awayTeam: "South Korea",
    homeTeamFlag: "🇯🇵",
    awayTeamFlag: "🇰🇷",
    group: "Group A",
    venue: "AT&T Stadium",
    city: "Dallas",
    matchDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    homeScore: 1,
    awayScore: 1,
    status: "Finished",
  },
];

export const mockPredictions = [
  // Live match prediction
  {
    _id: "pred-live-1",
    matchId: "match-live-1",
    predictedHomeScore: 2,
    predictedAwayScore: 1,
    pointsAwarded: 0,
    predictionCount: 1,
    match: {
      _id: "match-live-1",
      homeTeam: "France",
      awayTeam: "England",
      homeTeamFlag: "🇫🇷",
      awayTeamFlag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
      group: "Group A",
      homeScore: 1,
      awayScore: 1,
      status: "Live",
      matchDate: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    },
  },
  // Upcoming predictions
  {
    _id: "pred-1",
    matchId: "match-1",
    predictedHomeScore: 2,
    predictedAwayScore: 1,
    pointsAwarded: 0,
    predictionCount: 1,
    match: {
      _id: "match-1",
      homeTeam: "USA",
      awayTeam: "Mexico",
      homeTeamFlag: "🇺🇸",
      awayTeamFlag: "🇲🇽",
      group: "Group C",
      status: "Not Started",
      matchDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
  },
  {
    _id: "pred-upcoming-1",
    matchId: "match-upcoming-1",
    predictedHomeScore: 3,
    predictedAwayScore: 2,
    pointsAwarded: 0,
    predictionCount: 2,
    match: {
      _id: "match-upcoming-1",
      homeTeam: "Brazil",
      awayTeam: "Argentina",
      homeTeamFlag: "🇧🇷",
      awayTeamFlag: "🇦🇷",
      group: "Group A",
      status: "Not Started",
      matchDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
  },
  // Finished predictions
  {
    _id: "pred-2",
    matchId: "match-3",
    predictedHomeScore: 2,
    predictedAwayScore: 1,
    pointsAwarded: 300,
    predictionCount: 1,
    match: {
      _id: "match-3",
      homeTeam: "Spain",
      awayTeam: "Germany",
      homeTeamFlag: "🇪🇸",
      awayTeamFlag: "🇩🇪",
      group: "Group D",
      homeScore: 2,
      awayScore: 1,
      status: "Finished",
      matchDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
  },
  {
    _id: "pred-finished-1",
    matchId: "match-finished-1",
    predictedHomeScore: 2,
    predictedAwayScore: 2,
    pointsAwarded: 150,
    predictionCount: 1,
    match: {
      _id: "match-finished-1",
      homeTeam: "Belgium",
      awayTeam: "Colombia",
      homeTeamFlag: "🇧🇪",
      awayTeamFlag: "🇨🇴",
      group: "Group C",
      homeScore: 3,
      awayScore: 2,
      status: "Finished",
      matchDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
  },
  {
    _id: "pred-finished-2",
    matchId: "match-finished-2",
    predictedHomeScore: 1,
    predictedAwayScore: 1,
    pointsAwarded: 300,
    predictionCount: 3,
    match: {
      _id: "match-finished-2",
      homeTeam: "Japan",
      awayTeam: "South Korea",
      homeTeamFlag: "🇯🇵",
      awayTeamFlag: "🇰🇷",
      group: "Group A",
      homeScore: 1,
      awayScore: 1,
      status: "Finished",
      matchDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
  },
];

export const mockLeaderboard = [
  { _id: "user-1", rank: 1, fullName: "Sarah Johnson", name: "Sarah Johnson", totalPoints: 4850, points: 4850 },
  { _id: "user-2", rank: 2, fullName: "Michael Chen", name: "Michael Chen", totalPoints: 4620, points: 4620 },
  { _id: "user-3", rank: 3, fullName: "Emma Williams", name: "Emma Williams", totalPoints: 4390, points: 4390 },
  { _id: "user-4", rank: 4, fullName: "James Wilson", name: "James Wilson", totalPoints: 3980, points: 3980 },
  { _id: "user-5", rank: 5, fullName: "Sophia Davis", name: "Sophia Davis", totalPoints: 3750, points: 3750 },
  { _id: "user-6", rank: 6, fullName: "Oliver Garcia", name: "Oliver Garcia", totalPoints: 3520, points: 3520 },
  { _id: "user-7", rank: 7, fullName: "Isabella Lopez", name: "Isabella Lopez", totalPoints: 3340, points: 3340 },
  { _id: "user-8", rank: 8, fullName: "Lucas Martinez", name: "Lucas Martinez", totalPoints: 3120, points: 3120 },
  { _id: "user-9", rank: 9, fullName: "Mia Rodriguez", name: "Mia Rodriguez", totalPoints: 2890, points: 2890 },
  { _id: "user-10", rank: 10, fullName: "Ethan Anderson", name: "Ethan Anderson", totalPoints: 2670, points: 2670 },
  { _id: "user-11", rank: 11, fullName: "Ava Thompson", name: "Ava Thompson", totalPoints: 2540, points: 2540 },
  { _id: "mock-user-123", rank: 42, fullName: "Alex Martinez", name: "Alex Martinez", totalPoints: 2450, points: 2450 },
  { _id: "user-13", rank: 43, fullName: "Noah White", name: "Noah White", totalPoints: 2420, points: 2420 },
  { _id: "user-14", rank: 44, fullName: "Charlotte Brown", name: "Charlotte Brown", totalPoints: 2380, points: 2380 },
  { _id: "user-15", rank: 45, fullName: "Liam Taylor", name: "Liam Taylor", totalPoints: 2310, points: 2310 },
];

// Flag to enable/disable mock mode
export const MOCK_MODE = false; // Set to false for production

// Helper to check if we should use mock data
export const useMockData = () => {
  // Only use mock mode in development AND when explicitly enabled via URL or flag
  if (typeof window !== "undefined") {
    const urlParams = new URLSearchParams(window.location.search);
    const urlMock = urlParams.get("mock") === "true";
    return urlMock || (process.env.NODE_ENV === "development" && MOCK_MODE);
  }
  return false;
};
