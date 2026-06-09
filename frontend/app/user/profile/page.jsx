/*
 * User Profile Page
 * Displays user information, collapsible password change section, and withdrawal section.
 * Features password validation and withdrawal tier options with Esewa integration.
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Trophy,
  Lock,
  Eye,
  EyeOff,
  Check,
  X,
  Loader2,
  ChevronDown,
  Wallet,
  DollarSign,
} from "lucide-react";
import Link from "next/link";
import {
  getUser,
  getToken,
  changePassword,
  getWithdrawalOptions,
  createWithdrawal,
} from "@/lib/api";

/* ──── Password strength validation rules ──── */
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

/* ──── Requirement badge component ──── */
function RequirementBadge({ met, label }) {
  return (
    <div className="flex items-center gap-2 text-xs sm:text-sm">
      {met ? (
        <Check size={14} className="text-emerald-400 flex-shrink-0" />
      ) : (
        <X size={14} className="text-gray-600 flex-shrink-0" />
      )}
      <span className={met ? "text-emerald-400" : "text-gray-500"}>
        {label}
      </span>
    </div>
  );
}

/* ──── User points display card ──── */
function UserPointsCard({ user }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/15 to-emerald-600/5 p-6 sm:p-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-6">
        {/* Avatar & info */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center font-bold text-white text-xl sm:text-2xl flex-shrink-0">
            {user?.name
              ?.split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2) || "U"}
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              {user?.name || "User"}
            </h2>
            <p className="text-gray-400 text-xs sm:text-sm mt-1">
              {user?.email || "No email"}
            </p>
            <p className="text-gray-600 text-xs mt-1">
              {user?.role === "Admin" ? "👑 Admin Account" : "⚽ Player"}
            </p>
          </div>
        </div>

        {/* Points display */}
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="text-center sm:text-right">
            <div className="flex items-center justify-center sm:justify-end gap-2 mb-2">
              <Trophy className="text-amber-400 flex-shrink-0" size={24} />
              <span className="text-3xl sm:text-4xl font-black text-amber-300 tabular-nums">
                {user?.points || 0}
              </span>
            </div>
            <p className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-widest font-bold">
              Total Points
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ──── Collapsible Change Password Section ──── */
function ChangePasswordSection({ user }) {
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

  /* ── Auto-dismiss error message after 3 seconds ── */
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  /* ── Auto-dismiss success message after 3 seconds ── */
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        setSuccess("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const newPasswordRequirements = getPasswordRequirements(newPassword);
  const requirementsMet = allRequirementsMet(newPasswordRequirements);
  const passwordsMatch =
    newPassword && newPassword === confirmPassword && newPassword.length > 0;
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
      await changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      setSuccess("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        router.push("/user/dashboard");
      }, 2000);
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
      transition={{ duration: 0.5, delay: 0.1 }}
      className="rounded-2xl border border-white/8 bg-[#0d1120]/90 backdrop-blur-xl overflow-hidden"
    >
      {/* Header with toggle button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 sm:px-8 py-4 flex items-center justify-between hover:bg-white/5 transition-colors"
      >
        <h3 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
          🔐 Change Password
        </h3>
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <ChevronDown size={20} className="text-gray-400" />
        </motion.div>
      </button>

      {/* Expandable content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-white/8 p-6 sm:p-8"
          >
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
              {/* Error message */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-2.5 rounded-xl border border-red-500/25 bg-red-500/8 px-4 py-3"
                >
                  <span className="text-red-400 mt-0.5 flex-shrink-0 text-sm">
                    ⚠
                  </span>
                  <p className="text-xs sm:text-sm text-red-300 leading-snug">
                    {error}
                  </p>
                </motion.div>
              )}

              {/* Success message */}
              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/8 px-4 py-3"
                >
                  <span className="text-emerald-400 mt-0.5 flex-shrink-0 text-sm">
                    ✓
                  </span>
                  <p className="text-xs sm:text-sm text-emerald-300 leading-snug">
                    {success}
                  </p>
                </motion.div>
              )}

              {/* Current password input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">
                  Current Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600 w-4 h-4" />
                  <input
                    type={showCurrentPassword ? "text" : "password"}
                    placeholder="Enter current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className={`w-full pl-10 pr-11 py-3 rounded-xl border bg-white/4 text-white text-sm placeholder-gray-600 focus:outline-none focus:bg-white/6 transition-colors disabled:opacity-50 ${
                      error && error.includes("Current password")
                        ? "border-red-500/50 focus:border-red-500/50"
                        : "border-white/8 focus:border-emerald-500/50"
                    }`}
                    disabled={isLoading}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    disabled={isLoading}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-300 transition-colors w-4 h-4"
                  >
                    {showCurrentPassword ? (
                      <EyeOff size={16} />
                    ) : (
                      <Eye size={16} />
                    )}
                  </button>
                </div>
              </div>

              {/* New password input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600 w-4 h-4" />
                  <input
                    type={showNewPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    onFocus={() => setIsPasswordFocused(true)}
                    onBlur={() => setIsPasswordFocused(false)}
                    className="w-full pl-10 pr-11 py-3 rounded-xl border border-white/8 bg-white/4 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 focus:bg-white/6 transition-colors disabled:opacity-50"
                    disabled={isLoading}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    disabled={isLoading}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-300 transition-colors w-4 h-4"
                  >
                    {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {/* Password requirements — shows on focus */}
                <AnimatePresence>
                  {isPasswordFocused && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="rounded-xl border border-white/6 bg-white/3 p-4 space-y-3 mt-2">
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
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
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Confirm password input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600 w-4 h-4" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`w-full pl-10 pr-11 py-3 rounded-xl border bg-white/4 text-white text-sm placeholder-gray-600 focus:outline-none focus:bg-white/6 transition-colors disabled:opacity-50 ${
                      confirmPassword
                        ? passwordsMatch
                          ? "border-emerald-500/50 focus:border-emerald-500/50"
                          : "border-red-500/50 focus:border-red-500/50"
                        : "border-white/8 focus:border-emerald-500/50"
                    }`}
                    disabled={isLoading}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    disabled={isLoading}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-300 transition-colors w-4 h-4"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={16} />
                    ) : (
                      <Eye size={16} />
                    )}
                  </button>
                </div>

                {confirmPassword && !passwordsMatch && (
                  <p className="text-[10px] sm:text-xs text-red-400 mt-1">
                    Passwords do not match
                  </p>
                )}
                {confirmPassword && passwordsMatch && (
                  <p className="text-[10px] sm:text-xs text-emerald-400 mt-1">
                    ✓ Passwords match
                  </p>
                )}
              </div>

              {/* Submit button */}
              <motion.button
                whileHover={!isLoading ? { scale: 1.02 } : {}}
                whileTap={!isLoading ? { scale: 0.98 } : {}}
                type="submit"
                disabled={!canSubmit || isLoading}
                className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-white/8 disabled:text-gray-600 disabled:cursor-not-allowed py-3 rounded-xl font-bold text-sm sm:text-base text-black transition-all shadow-[0_4px_20px_rgba(16,185,129,0.25)] hover:shadow-[0_6px_28px_rgba(16,185,129,0.35)] flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin w-4 h-4" size={18} />
                    <span>Updating…</span>
                  </>
                ) : (
                  "Update Password"
                )}
              </motion.button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ──── Collapsible Withdrawal Section ──── */
function WithdrawalSection({ user }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [withdrawalOptions, setWithdrawalOptions] = useState(null);
  const [selectedTier, setSelectedTier] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [esewaId, setEsewaId] = useState("");
  const [accountHolderName, setAccountHolderName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /* ── Auto-dismiss error message after 3 seconds ── */
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  /* ── Auto-dismiss success message after 3 seconds ── */
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        setSuccess("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const loadWithdrawalOptions = async () => {
    try {
      const options = await getWithdrawalOptions();
      setWithdrawalOptions(options);
    } catch (err) {
      setError(err.message || "Failed to load withdrawal options");
    }
  };

  useEffect(() => {
    if (isExpanded && !withdrawalOptions) {
      loadWithdrawalOptions();
    }
  }, [isExpanded]);

  const handleWithdrawClick = (tier) => {
    if (user?.points >= tier.points) {
      setSelectedTier(tier);
      setShowForm(true);
      setError("");
      setSuccess("");
    }
  };

  const handleSubmitWithdrawal = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!esewaId || !/^\d{10}$/.test(esewaId)) {
      setError("Esewa ID must be a valid 10-digit phone number");
      return;
    }

    if (!accountHolderName || accountHolderName.trim().length < 2) {
      setError("Account holder name must be at least 2 characters");
      return;
    }

    setIsLoading(true);

    try {
      const result = await createWithdrawal({
        pointsWithdrawn: selectedTier.points,
        esewaId,
        accountHolderName,
      });

      setSuccess(
        "✅ Your withdrawal request is in pending state. You'll be notified once the payment is done."
      );
      setEsewaId("");
      setAccountHolderName("");
      setShowForm(false);
      setSelectedTier(null);

      setTimeout(() => {
        loadWithdrawalOptions();
      }, 2000);
    } catch (err) {
      setError(err.message || "Failed to process withdrawal");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="rounded-2xl border border-white/8 bg-[#0d1120]/90 backdrop-blur-xl overflow-hidden"
    >
      {/* Header with toggle button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 sm:px-8 py-4 flex items-center justify-between hover:bg-white/5 transition-colors"
      >
        <h3 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
          💰 Withdraw Points
        </h3>
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <ChevronDown size={20} className="text-gray-400" />
        </motion.div>
      </button>

      {/* Expandable content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-white/8 p-6 sm:p-8"
          >
            {/* Error message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-2.5 rounded-xl border border-red-500/25 bg-red-500/8 px-4 py-3 mb-4"
              >
                <span className="text-red-400 mt-0.5 flex-shrink-0 text-sm">
                  ⚠
                </span>
                <p className="text-xs sm:text-sm text-red-300 leading-snug">
                  {error}
                </p>
              </motion.div>
            )}

            {/* Success message */}
            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/8 px-4 py-3 mb-4"
              >
                <span className="text-emerald-400 mt-0.5 flex-shrink-0 text-sm">
                  ✓
                </span>
                <p className="text-xs sm:text-sm text-emerald-300 leading-snug">
                  {success}
                </p>
              </motion.div>
            )}

            {/* Show form or withdrawal options */}
            {showForm && selectedTier ? (
              <form onSubmit={handleSubmitWithdrawal} className="space-y-4">
                <div className="rounded-xl border border-white/6 bg-white/3 p-4">
                  <p className="text-sm text-gray-300 mb-2">
                    Withdrawing{" "}
                    <span className="font-bold text-amber-300">
                      {selectedTier.points} points
                    </span>{" "}
                    = 
                    <span className="font-bold text-emerald-300 ml-1">
                      {selectedTier.rupees} Rs
                    </span>
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">
                    Esewa ID (10-digit phone)
                  </label>
                  <input
                    type="tel"
                    placeholder="98xxxxxxxxx"
                    value={esewaId}
                    onChange={(e) => setEsewaId(e.target.value.replace(/\D/g, ""))}
                    maxLength="10"
                    className="w-full px-4 py-3 rounded-xl border border-white/8 bg-white/4 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 focus:bg-white/6 transition-colors disabled:opacity-50"
                    disabled={isLoading}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">
                    Account Holder Name
                  </label>
                  <input
                    type="text"
                    placeholder="Full name"
                    value={accountHolderName}
                    onChange={(e) => setAccountHolderName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/8 bg-white/4 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 focus:bg-white/6 transition-colors disabled:opacity-50"
                    disabled={isLoading}
                    required
                  />
                </div>

                <div className="flex gap-3">
                  <motion.button
                    whileHover={!isLoading ? { scale: 1.02 } : {}}
                    whileTap={!isLoading ? { scale: 0.98 } : {}}
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-400 disabled:bg-white/8 disabled:cursor-not-allowed py-3 rounded-xl font-bold text-sm text-black transition-all flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="animate-spin w-4 h-4" size={16} />
                        <span>Processing…</span>
                      </>
                    ) : (
                      "Confirm Withdrawal"
                    )}
                  </motion.button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setSelectedTier(null);
                      setEsewaId("");
                      setAccountHolderName("");
                    }}
                    className="px-4 py-3 rounded-xl border border-white/8 text-white hover:bg-white/5 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-gray-300 mb-4">
                  Your points:{" "}
                  <span className="font-bold text-amber-300">{user?.points || 0}</span>
                </p>

                {/* Withdrawal tiers */}
                <div className="space-y-3">
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Wallet className="text-emerald-400" size={20} />
                      <div>
                        <p className="font-bold text-white">300 Points</p>
                        <p className="text-xs text-gray-400">= 100 Rs</p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={
                        (user?.points || 0) >= 300 ? { scale: 1.05 } : {}
                      }
                      whileTap={
                        (user?.points || 0) >= 300 ? { scale: 0.95 } : {}
                      }
                      onClick={() => handleWithdrawClick({ points: 300, rupees: 100 })}
                      disabled={(user?.points || 0) < 300}
                      className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-gray-600 disabled:cursor-not-allowed text-black font-bold text-sm transition-colors"
                    >
                      Withdraw
                    </motion.button>
                  </div>

                  <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Wallet className="text-indigo-400" size={20} />
                      <div>
                        <p className="font-bold text-white">500 Points</p>
                        <p className="text-xs text-gray-400">= 300 Rs</p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={
                        (user?.points || 0) >= 500 ? { scale: 1.05 } : {}
                      }
                      whileTap={
                        (user?.points || 0) >= 500 ? { scale: 0.95 } : {}
                      }
                      onClick={() => handleWithdrawClick({ points: 500, rupees: 300 })}
                      disabled={(user?.points || 0) < 500}
                      className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-gray-600 disabled:cursor-not-allowed text-black font-bold text-sm transition-colors"
                    >
                      Withdraw
                    </motion.button>
                  </div>
                </div>

                <p className="text-[10px] text-gray-500 mt-4 text-center">
                  💳 Payments processed via Esewa
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ──── Main profile page component ──── */
export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /* ── Check authentication and load user data ── */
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
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-4 text-gray-400">
          <div className="h-10 w-10 rounded-full border-2 border-white/20 border-t-white/80 animate-spin" />
          <span className="text-sm tracking-wide">Loading profile…</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-80px)] text-white">
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-10 text-center text-red-300">
          User data not found. Please log in again.
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#050816] text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8 py-6 sm:py-8 md:py-10 lg:py-12 space-y-6 sm:space-y-8">
        {/* Back button */}
        <Link href="/user/dashboard">
          <motion.button
            whileHover={{ x: -4 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors text-sm"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </motion.button>
        </Link>

        {/* Page header */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-2"
        >
          <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.35em] text-emerald-400">
            Account
          </p>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
            My Profile
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 max-w-xl leading-relaxed">
            Manage your account, change password, and withdraw your points.
          </p>
        </motion.section>

        {/* User points card */}
        <UserPointsCard user={user} />

        {/* Change password section (collapsible) */}
        <ChangePasswordSection user={user} />

        {/* Withdrawal section (collapsible) */}
        <WithdrawalSection user={user} />

        {/* Security info section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="rounded-2xl border border-white/8 bg-[#0d1120]/90 backdrop-blur-xl p-6 sm:p-8"
        >
          <h3 className="text-base sm:text-lg font-black text-white mb-4">
            🛡️ Security Tips
          </h3>
          <ul className="space-y-2.5 text-xs sm:text-sm text-gray-400">
            <li className="flex items-start gap-3">
              <span className="text-emerald-400 font-bold mt-0.5">✓</span>
              <span>
                Use a strong password with uppercase letters, numbers, and
                special characters
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-emerald-400 font-bold mt-0.5">✓</span>
              <span>Never share your password with anyone</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-emerald-400 font-bold mt-0.5">✓</span>
              <span>Change your password regularly (recommended monthly)</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-emerald-400 font-bold mt-0.5">✓</span>
              <span>
                Log out from your account when using shared devices
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-emerald-400 font-bold mt-0.5">✓</span>
              <span>
                Ensure your Esewa account details are correct before withdrawing
              </span>
            </li>
          </ul>
        </motion.div>
      </div>
    </div>
  );
}
