/*
 * API Module
 * Centralized API client for all backend communication.
 * Handles authentication tokens, request/response processing, and error handling.
 */

import {
  mockUser,
  mockDashboardStats,
  mockMatches,
  mockPredictions,
  mockLeaderboard,
  useMockData,
} from "./mockData";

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
  // Use mock data if enabled
  if (useMockData()) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ data: mockMatches });
      }, 500);
    });
  }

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
  // Use mock data if enabled
  if (useMockData()) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ data: mockPredictions });
      }, 500);
    });
  }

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
  // Use mock data if enabled
  if (useMockData()) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const start = (page - 1) * limit;
        const end = start + limit;
        const paginatedData = mockLeaderboard.slice(start, end);
        
        resolve({
          data: paginatedData,
          pagination: {
            currentPage: page,
            totalPages: Math.ceil(mockLeaderboard.length / limit),
            totalUsers: mockLeaderboard.length,
            usersPerPage: limit,
          },
        });
      }, 500);
    });
  }

  const response = await fetch(
    `${API_BASE_URL}/users/leaderboard?page=${page}&limit=${limit}`
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch leaderboard");
  }
  return data;
}

/**
 * Change user password (requires authentication)
 * @param {Object} passwords - Password data
 * @param {string} passwords.currentPassword - Current password
 * @param {string} passwords.newPassword - New password
 * @param {string} passwords.confirmPassword - Confirm new password
 * @returns {Promise<Object>} Success message
 */
export async function changePassword(passwords) {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");

  const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(passwords),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to change password");
  }
  return data;
}

/**
 * Get available withdrawal options for user (requires authentication)
 * @returns {Promise<Object>} Available withdrawal tiers and current points
 */
export async function getWithdrawalOptions() {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");

  const response = await fetch(`${API_BASE_URL}/withdrawals/options`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch withdrawal options");
  }
  return data;
}

/**
 * Create a withdrawal request (requires authentication)
 * @param {Object} withdrawalData - Withdrawal data
 * @param {number} withdrawalData.pointsWithdrawn - Points to withdraw
 * @param {string} withdrawalData.esewaId - 10-digit Esewa phone number
 * @param {string} withdrawalData.accountHolderName - Full name for Esewa account
 * @returns {Promise<Object>} Created withdrawal request
 */
export async function createWithdrawal(withdrawalData) {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");

  const response = await fetch(`${API_BASE_URL}/withdrawals`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(withdrawalData),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to create withdrawal request");
  }
  return data;
}

/**
 * Get user's withdrawal history (requires authentication)
 * @returns {Promise<Object>} User's withdrawal requests
 */
export async function getUserWithdrawals() {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");

  const response = await fetch(`${API_BASE_URL}/withdrawals/history`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch withdrawal history");
  }
  return data;
}

/**
 * Get all pending withdrawals (admin only)
 * @returns {Promise<Object>} All pending withdrawal requests
 */
export async function getPendingWithdrawals() {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");

  const response = await fetch(`${API_BASE_URL}/withdrawals/admin/pending`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch pending withdrawals");
  }
  return data;
}

/**
 * Get all withdrawals with filters (admin only)
 * @param {string} status - Filter by status (pending, completed, rejected)
 * @param {number} page - Page number
 * @param {number} limit - Items per page
 * @returns {Promise<Object>} Withdrawals with pagination
 */
export async function getAllWithdrawals(status = null, page = 1, limit = 10) {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");

  let url = `${API_BASE_URL}/withdrawals/admin/all?page=${page}&limit=${limit}`;
  if (status) {
    url += `&status=${status}`;
  }

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch withdrawals");
  }
  return data;
}

/**
 * Get withdrawal details (admin only)
 * @param {string} withdrawalId - Withdrawal ID
 * @returns {Promise<Object>} Withdrawal details with user info
 */
export async function getWithdrawalDetails(withdrawalId) {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");

  const response = await fetch(
    `${API_BASE_URL}/withdrawals/admin/${withdrawalId}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch withdrawal details");
  }
  return data;
}

/**
 * Update withdrawal status to completed (admin only)
 * @param {string} withdrawalId - Withdrawal ID
 * @returns {Promise<Object>} Updated withdrawal
 */
export async function updateWithdrawalStatus(withdrawalId) {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");

  const response = await fetch(
    `${API_BASE_URL}/withdrawals/admin/${withdrawalId}/status`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({}),
    }
  );

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to complete withdrawal");
  }
  return data;
}

/**
 * Get user dashboard statistics (requires authentication)
 * @returns {Promise<Object>} Dashboard stats with points, predictions, leaderboard, etc.
 */
export async function getUserDashboardStats() {
  // Use mock data if enabled
  if (useMockData()) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ data: mockDashboardStats });
      }, 500); // Simulate network delay
    });
  }

  const token = getToken();
  if (!token) throw new Error("Not authenticated");

  const response = await fetch(`${API_BASE_URL}/stats/user/dashboard`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch dashboard stats");
  }
  return data;
}

/**
 * Get admin dashboard statistics (admin only)
 * @returns {Promise<Object>} Admin dashboard stats with users, matches, predictions, etc.
 */
export async function getAdminDashboardStats() {
  const token = getToken();
  if (!token) throw new Error("Not authenticated");

  const response = await fetch(`${API_BASE_URL}/stats/admin/dashboard`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch admin dashboard stats");
  }
  return data;
}

