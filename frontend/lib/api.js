/*
 * API Module
 * Centralized API client for all backend communication.
 * Handles authentication tokens, request/response processing, and error handling.
 */

/* API base URL - update when deploying */
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

/**
 * Register a new user
 * @param {Object} userData - User registration data
 * @param {string} userData.fullName - User's full name
 * @param {string} userData.email - User's email
 * @param {string} userData.gender - User's gender (male/female/other)
 * @param {string} userData.password - User's password
 * @returns {Promise<Object>} Response with user data and token
 */
export async function registerUser(userData) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Registration failed");
  }

  return data;
}

/**
 * Login user with email and password
 * @param {Object} credentials - Login credentials
 * @param {string} credentials.email - User's email
 * @param {string} credentials.password - User's password
 * @returns {Promise<Object>} Response with user data and token
 */
export async function loginUser(credentials) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Login failed");
  }

  return data;
}

/* Save JWT token to localStorage */
export function saveToken(token) {
  if (typeof window !== "undefined") {
    localStorage.setItem("authToken", token);
  }
}

/* Get JWT token from localStorage */
export function getToken() {
  if (typeof window !== "undefined") {
    return localStorage.getItem("authToken");
  }
  return null;
}

/* Remove JWT token from localStorage */
export function removeToken() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("authToken");
  }
}

/* Save user data to localStorage */
export function saveUser(user) {
  if (typeof window !== "undefined") {
    localStorage.setItem("user", JSON.stringify(user));
  }
}

/* Get user data from localStorage */
export function getUser() {
  if (typeof window !== "undefined") {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  }
  return null;
}

/* Remove user data from localStorage */
export function removeUser() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("user");
  }
}

/**
 * Get all matches from backend
 * @returns {Promise<Object>} Matches data
 */
export async function fetchMatches() {
  const response = await fetch(`${API_BASE_URL}/matches`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch matches");
  }
  return data;
}

/**
 * Create a prediction for a match (requires authentication)
 * @param {Object} prediction - Prediction data
 * @param {string} prediction.matchId - Match ID
 * @param {number} prediction.predictedHomeScore - Predicted home score
 * @param {number} prediction.predictedAwayScore - Predicted away score
 * @returns {Promise<Object>} Created prediction
 */
export async function createPrediction(prediction) {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");

  const response = await fetch(`${API_BASE_URL}/predictions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(prediction),
  });

  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to create prediction");
  return data;
}

/**
 * Get a single match by ID
 * @param {string} id - Match ID
 * @returns {Promise<Object>} Match data
 */
export async function fetchMatchById(id) {
  const response = await fetch(`${API_BASE_URL}/matches/${id}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch match");
  }
  return data;
}

/**
 * Get current user's predictions (requires authentication)
 * @returns {Promise<Object>} User's predictions
 */
export async function getUserPredictions() {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");

  const response = await fetch(`${API_BASE_URL}/predictions/user/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to fetch user predictions");
  return data;
}

/**
 * Update an existing prediction (requires authentication)
 * @param {string} predictionId - Prediction ID
 * @param {Object} body - Updated prediction data
 * @returns {Promise<Object>} Updated prediction
 */
export async function updatePrediction(predictionId, body) {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");

  const response = await fetch(`${API_BASE_URL}/predictions/${predictionId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  const data = await response.json();
  if (!response.ok)
    throw new Error(data.message || "Failed to update prediction");
  return data;
}

/**
 * Get all tournament groups
 * @returns {Promise<Object>} Groups data
 */
export async function fetchGroups() {
  const response = await fetch(`${API_BASE_URL}/matches/groups`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch groups");
  }
  return data;
}

/**
 * Create a new match (admin only)
 * @param {Object} match - Match data
 * @returns {Promise<Object>} Created match
 */
export async function createMatch(match) {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");

  const response = await fetch(`${API_BASE_URL}/matches`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(match),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to create match");
  return data;
}

/**
 * Update a match (admin only)
 * @param {string} matchId - Match ID
 * @param {Object} body - Updated match data
 * @returns {Promise<Object>} Updated match
 */
export async function updateMatch(matchId, body) {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");

  const response = await fetch(`${API_BASE_URL}/matches/${matchId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to update match");
  return data;
}

/**
 * Delete a match (admin only)
 * @param {string} matchId - Match ID
 * @returns {Promise<Object>} Deleted match
 */
export async function deleteMatch(matchId) {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");

  const response = await fetch(`${API_BASE_URL}/matches/${matchId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to delete match");
  return data;
}

/**
 * Get all non-admin users (admin only)
 * @returns {Promise<Object>} Users data
 */
export async function getUsers() {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");

  const response = await fetch(`${API_BASE_URL}/users`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to fetch users");
  return data;
}

/**
 * Create a new user (admin only)
 * @param {Object} userData - User data
 * @returns {Promise<Object>} Created user
 */
export async function createUser(userData) {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");
  const response = await fetch(`${API_BASE_URL}/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(userData),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to create user");
  return data;
}

/**
 * Update a user by ID (admin only)
 * @param {string} userId - User ID
 * @param {Object} userData - Updated user data
 * @returns {Promise<Object>} Updated user
 */
export async function updateUser(userId, userData) {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");
  const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(userData),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to update user");
  return data;
}

/**
 * Delete a user and all their predictions (admin only)
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Deleted user
 */
export async function deleteUser(userId) {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");
  const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Failed to delete user");
  return data;
}

/* Clear all auth data and logout user */
export function logout() {
  removeToken();
  removeUser();
}

/**
 * Get paginated leaderboard
 * @param {number} page - Page number (default 1)
 * @param {number} limit - Items per page (default 100)
 * @returns {Promise<Object>} Leaderboard data with pagination
 */
export async function fetchLeaderboard(page = 1, limit = 100) {
  const response = await fetch(
    `${API_BASE_URL}/users/leaderboard?page=${page}&limit=${limit}`
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch leaderboard");
  }
  return data;
}
