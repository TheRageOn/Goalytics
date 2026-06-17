/*
 * User Profile Page — Goalytics Enhanced
 * Tactical dark aesthetic: warm blacks, gold accents, data-first layout
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { User, Lock, Eye, EyeOff, Check, X, ChevronDown, Trophy } from "lucide-react";
import { getUser, getToken, changePassword } from "@/lib/api";

const getPasswordRequirements = (password) => {
  return {
    minLength: password.length >= 6,
    hasUppercase: /[A-Z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[@$!%*?&]/.test(password),
  };
};

const allRequirementsMet = (requirements) => {
  return Object.values(requirements).every((req) => req);
};

function RequirementBadge({ met, label }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      {met ? (
        <Check size={14} style={{ color: "var(--g-gold)" }} />
      ) : (
        <X size={14} style={{ color: "var(--g-muted)" }} />
      )}
      <span
        style={{
          fontFamily: "var(--font-body)",
          fontSize: 12,
          color: met ? "var(--g-gold)" : "var(--g-muted)",
        }}
      >
        {label}
      </span>
    </div>
  );
}

function UserProfileCard({ user }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: "linear-gradient(135deg, rgba(201,168,76,0.12) 0%, rgba(26,24,0,0.7) 100%)",
        border: "1px solid rgba(201,168,76,0.35)",
        borderRadius: 16,
        padding: "32px 28px",
        position: "relative",
        overflow: "hidden",
        boxShadow: "0 0 40px rgba(201,168,76,0.08)",
      }}
    >
      {/* Glow effect */}
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: 150,
          height: 150,
          background: "radial-gradient(circle at top right, rgba(201,168,76,0.15), transparent 70%)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 24,
          alignItems: "center",
          textAlign: "center",
        }}
      >
        {/* Avatar */}
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: "50%",
            background: "linear-gradient(135deg, rgba(201,168,76,0.3), rgba(201,168,76,0.15))",
            border: "2px solid rgba(201,168,76,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "var(--font-display)",
            fontSize: 28,
            color: "var(--g-gold)",
          }}
        >
          {(user?.name || "U")
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2)}
        </div>

        {/* Name & Email */}
        <div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 32,
              color: "var(--g-cream)",
              letterSpacing: "0.02em",
              marginBottom: 8,
            }}
          >
            {user?.name || "User"}
          </h2>
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 13,
              color: "var(--g-text)",
              marginBottom: 4,
            }}
          >
            {user?.email || "No email"}
          </p>
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 11,
              color: "var(--g-muted)",
            }}
          >
            {user?.role === "Admin" ? "👑 Admin Account" : "⚽ Player"}
          </p>
        </div>

        {/* Points */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "16px 32px",
            borderRadius: 12,
            background: "rgba(201,168,76,0.15)",
            border: "1px solid rgba(201,168,76,0.3)",
          }}
        >
          <Trophy size={24} style={{ color: "var(--g-gold)" }} />
          <div style={{ textAlign: "left" }}>
            <p
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 36,
                color: "var(--g-gold)",
                lineHeight: 1,
                marginBottom: 4,
              }}
            >
              {user?.points || 0}
            </p>
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: "0.15em",
                color: "var(--g-text)",
                textTransform: "uppercase",
              }}
            >
              Total Points
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function ChangePasswordSection() {
  const router = useRouter();
  const [isExpanded, setIsExpanded] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const newPasswordRequirements = getPasswordRequirements(newPassword);
  const requirementsMet = allRequirementsMet(newPasswordRequirements);
  const passwordsMatch = newPassword && newPassword === confirmPassword && newPassword.length > 0;
  const canSubmit = requirementsMet && passwordsMatch && currentPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!canSubmit) {
      setError("Please meet all requirements");
      return;
    }

    setIsLoading(true);

    try {
      await changePassword({ currentPassword, newPassword, confirmPassword });
      setSuccess("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => router.push("/user/dashboard"), 2000);
    } catch (err) {
      const errorMessage = err.message || "Failed to change password";
      if (
        errorMessage.toLowerCase().includes("current password") ||
        errorMessage.toLowerCase().includes("incorrect")
      ) {
        setError("❌ Current password is incorrect. Please try again.");
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      style={{
        background: "linear-gradient(135deg, rgba(20,18,6,0.85) 0%, rgba(12,11,6,0.85) 100%)",
        border: "1px solid rgba(201,168,76,0.12)",
        borderRadius: 16,
        overflow: "hidden",
      }}
    >
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        style={{
          width: "100%",
          padding: "20px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "transparent",
          border: "none",
          cursor: "pointer",
          transition: "background 0.2s",
        }}
        className="hover:bg-[rgba(201,168,76,0.05)]"
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Lock size={20} style={{ color: "var(--g-gold)" }} />
          <h3
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 20,
              color: "var(--g-cream)",
              letterSpacing: "0.04em",
            }}
          >
            CHANGE PASSWORD
          </h3>
        </div>
        <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.3 }}>
          <ChevronDown size={20} style={{ color: "var(--g-muted)" }} />
        </motion.div>
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              borderTop: "1px solid rgba(201,168,76,0.08)",
              padding: "24px",
            }}
          >
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    background: "rgba(139,32,32,0.1)",
                    border: "1px solid rgba(139,32,32,0.3)",
                    borderRadius: 8,
                    padding: "12px 16px",
                  }}
                >
                  <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "#ff6b6b" }}>
                    {error}
                  </p>
                </motion.div>
              )}

              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    background: "rgba(201,168,76,0.1)",
                    border: "1px solid rgba(201,168,76,0.3)",
                    borderRadius: 8,
                    padding: "12px 16px",
                  }}
                >
                  <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--g-gold)" }}>
                    {success}
                  </p>
                </motion.div>
              )}

              {/* Current password */}
              <div>
                <label
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.15em",
                    color: "var(--g-text)",
                    textTransform: "uppercase",
                    display: "block",
                    marginBottom: 8,
                  }}
                >
                  Current Password
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    type={showCurrentPassword ? "text" : "password"}
                    placeholder="Enter current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "12px 40px 12px 16px",
                      borderRadius: 8,
                      border: "1px solid rgba(201,168,76,0.15)",
                      background: "rgba(26,24,0,0.5)",
                      color: "var(--g-cream)",
                      fontSize: 14,
                      fontFamily: "var(--font-body)",
                    }}
                    className="focus:outline-none focus:border-[rgba(201,168,76,0.4)]"
                    disabled={isLoading}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    disabled={isLoading}
                    style={{
                      position: "absolute",
                      right: 12,
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "var(--g-muted)",
                    }}
                  >
                    {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* New password */}
              <div>
                <label
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.15em",
                    color: "var(--g-text)",
                    textTransform: "uppercase",
                    display: "block",
                    marginBottom: 8,
                  }}
                >
                  New Password
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    type={showNewPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    onFocus={() => setIsPasswordFocused(true)}
                    onBlur={() => setIsPasswordFocused(false)}
                    style={{
                      width: "100%",
                      padding: "12px 40px 12px 16px",
                      borderRadius: 8,
                      border: "1px solid rgba(201,168,76,0.15)",
                      background: "rgba(26,24,0,0.5)",
                      color: "var(--g-cream)",
                      fontSize: 14,
                      fontFamily: "var(--font-body)",
                    }}
                    className="focus:outline-none focus:border-[rgba(201,168,76,0.4)]"
                    disabled={isLoading}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    disabled={isLoading}
                    style={{
                      position: "absolute",
                      right: 12,
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "var(--g-muted)",
                    }}
                  >
                    {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                <AnimatePresence>
                  {isPasswordFocused && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      style={{
                        marginTop: 12,
                        padding: 16,
                        borderRadius: 8,
                        background: "rgba(201,168,76,0.05)",
                        border: "1px solid rgba(201,168,76,0.1)",
                      }}
                    >
                      <p
                        style={{
                          fontFamily: "var(--font-body)",
                          fontSize: 10,
                          fontWeight: 700,
                          letterSpacing: "0.15em",
                          color: "var(--g-muted)",
                          textTransform: "uppercase",
                          marginBottom: 12,
                        }}
                      >
                        Password Requirements
                      </p>
                      <div className="space-y-2">
                        <RequirementBadge
                          met={newPasswordRequirements.minLength}
                          label="At least 6 characters"
                        />
                        <RequirementBadge
                          met={newPasswordRequirements.hasUppercase}
                          label="At least one uppercase letter"
                        />
                        <RequirementBadge
                          met={newPasswordRequirements.hasNumber}
                          label="At least one number"
                        />
                        <RequirementBadge
                          met={newPasswordRequirements.hasSpecial}
                          label="At least one special character (@$!%*?&)"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Confirm password */}
              <div>
                <label
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.15em",
                    color: "var(--g-text)",
                    textTransform: "uppercase",
                    display: "block",
                    marginBottom: 8,
                  }}
                >
                  Confirm New Password
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "12px 40px 12px 16px",
                      borderRadius: 8,
                      border: `1px solid ${
                        confirmPassword
                          ? passwordsMatch
                            ? "rgba(201,168,76,0.4)"
                            : "rgba(139,32,32,0.4)"
                          : "rgba(201,168,76,0.15)"
                      }`,
                      background: "rgba(26,24,0,0.5)",
                      color: "var(--g-cream)",
                      fontSize: 14,
                      fontFamily: "var(--font-body)",
                    }}
                    className="focus:outline-none focus:border-[rgba(201,168,76,0.4)]"
                    disabled={isLoading}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    disabled={isLoading}
                    style={{
                      position: "absolute",
                      right: 12,
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "var(--g-muted)",
                    }}
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {confirmPassword && !passwordsMatch && (
                  <p style={{ fontFamily: "var(--font-body)", fontSize: 11, color: "#ff6b6b", marginTop: 6 }}>
                    Passwords do not match
                  </p>
                )}
                {confirmPassword && passwordsMatch && (
                  <p style={{ fontFamily: "var(--font-body)", fontSize: 11, color: "var(--g-gold)", marginTop: 6 }}>
                    ✓ Passwords match
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={!canSubmit || isLoading}
                style={{
                  width: "100%",
                  fontFamily: "var(--font-display)",
                  fontSize: 14,
                  letterSpacing: "0.1em",
                  background: canSubmit && !isLoading ? "var(--g-gold)" : "rgba(201,168,76,0.15)",
                  color: canSubmit && !isLoading ? "var(--g-black)" : "var(--g-muted)",
                  border: "none",
                  borderRadius: 8,
                  padding: "14px 16px",
                  cursor: canSubmit && !isLoading ? "pointer" : "not-allowed",
                  transition: "all 0.2s",
                }}
                className="font-bold hover:brightness-110"
              >
                {isLoading ? "UPDATING..." : "UPDATE PASSWORD"}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    const userData = getUser();

    if (!token || !userData) {
      router.push("/login");
      return;
    }

    setUser(userData);
    setLoading(false);
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-200px)] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div
            style={{
              width: 36,
              height: 36,
              border: "2px solid rgba(201,168,76,0.15)",
              borderTopColor: "var(--g-gold)",
              borderRadius: "50%",
            }}
            className="animate-spin"
          />
          <span
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 12,
              color: "var(--g-text)",
              letterSpacing: "0.08em",
            }}
          >
            Loading profile…
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 sm:space-y-9 pb-12">
      {/* Page header */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
        <p
          style={{
            fontFamily: "var(--font-body)",
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.25em",
            color: "var(--g-gold-dim)",
            textTransform: "uppercase",
            marginBottom: 8,
          }}
        >
          Account
        </p>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(32px,5vw,52px)",
            color: "var(--g-cream)",
            letterSpacing: "0.02em",
            lineHeight: 1.05,
            marginBottom: 10,
          }}
        >
          MY PROFILE
        </h1>
        <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--g-text)" }}>
          Manage your account settings and security
        </p>
      </motion.div>

      {/* Profile card */}
      <UserProfileCard user={user} />

      {/* Change password section */}
      <ChangePasswordSection />
    </div>
  );
}
