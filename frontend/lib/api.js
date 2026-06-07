// API base URL - update this when deploying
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
 * Login user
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

/**
 * Save auth token to localStorage
 * @param {string} token - JWT token
 */
export function saveToken(token) {
  if (typeof window !== "undefined") {
    localStorage.setItem("authToken", token);
  }
}

/**
 * Get auth token from localStorage
 * @returns {string|null} JWT token or null
 */
export function getToken() {
  if (typeof window !== "undefined") {
    return localStorage.getItem("authToken");
  }
  return null;
}

/**
 * Remove auth token from localStorage
 */
export function removeToken() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("authToken");
  }
}

/**
 * Save user data to localStorage
 * @param {Object} user - User data
 */
export function saveUser(user) {
  if (typeof window !== "undefined") {
    localStorage.setItem("user", JSON.stringify(user));
  }
}

/**
 * Get user data from localStorage
 * @returns {Object|null} User data or null
 */
export function getUser() {
  if (typeof window !== "undefined") {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  }
  return null;
}

/**
 * Remove user data from localStorage
 */
export function removeUser() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("user");
  }
}

/**
 * Get all matches from backend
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
 * Create a prediction for a match. Requires auth token.
 * @param {Object} prediction - { matchId, predictedHomeScore, predictedAwayScore }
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
 * Fetch a single match by ID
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
 * Get current user's predictions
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
 * Update an existing prediction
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
 * Get all groups from backend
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
 * Admin: create a new match
 * @param {Object} match - match payload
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
 * Admin: update a match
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
 * Admin: delete a match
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
 * Admin: get all non-admin users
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

// Admin: create a new user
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

// Admin: update a user by ID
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

// Admin: delete a user and all their data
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

/**
 * Logout user - clear all auth data
 */
export function logout() {
  removeToken();
  removeUser();
}
