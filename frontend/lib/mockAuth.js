/**
 * Mock Authentication Helper
 * Provides fake authentication for design preview without backend
 */

import { mockUser } from "./mockData";

export function enableMockAuth() {
  if (typeof window !== "undefined") {
    // Set fake token and user data
    localStorage.setItem("authToken", "mock-jwt-token-for-design-preview");
    localStorage.setItem("user", JSON.stringify(mockUser));
  }
}

export function isMockAuthEnabled() {
  if (typeof window !== "undefined") {
    return localStorage.getItem("authToken") === "mock-jwt-token-for-design-preview";
  }
  return false;
}

export function disableMockAuth() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
  }
}
