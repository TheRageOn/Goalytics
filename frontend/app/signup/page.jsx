/*
 * Signup Page
 * User registration with real-time password validation and strength requirements.
 * Includes email, gender, password confirmation, and requirement checklist.
 */
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  User,
  Mail,
  Lock,
  Check,
  X,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { registerUser, saveToken, saveUser } from "@/lib/api";

/* ─── Ambient glow blob ─────────────────────────────────────────────────── */
function Glow({ className }) {
  return (
    <div
      className={`pointer-events-none absolute rounded-full blur-[120px] ${className}`}
    />
  );
}

export default function Signup() {
  const router = useRouter();

  /* Form state */
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  /* Password strength rules */
  const requirements = [
    { label: "At least 6 characters", val: password.length >= 6 },
    { label: "At least one uppercase letter", val: /[A-Z]/.test(password) },
    { label: "At least one number", val: /[0-9]/.test(password) },
    {
      label: "At least one special character (@$!%*?&)",
      val: /[@$!%*?&]/.test(password),
    },
  ];

  const passwordsMatch = password && password === confirmPassword;
  const allRequirementsMet = requirements.every((r) => r.val);

  /* Submit handler — registers user then redirects to dashboard */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!allRequirementsMet) {
      setError("Please meet all password requirements.");
      return;
    }
    if (!passwordsMatch) {
      setError("Passwords do not match.");
      return;
    }
    setIsLoading(true);
    try {
      const response = await registerUser({
        fullName,
        email,
        gender,
        password,
      });
      saveToken(response.token);
      saveUser(response.user);
      router.push("/user/dashboard");
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  /* Confirm password border colour — neutral / green / red */
  const confirmBorder = !confirmPassword
    ? "border-white/8 focus:border-emerald-500/50"
    : passwordsMatch
      ? "border-emerald-500/50"
      : "border-red-500/50";

  return (
    <div className="relative min-h-screen bg-[#080c1a] text-white flex items-center justify-center overflow-hidden px-4 py-12">
      {/* ── Grain texture overlay ── */}
      <style>{`
        .grain-bg::after {
          content: "";
          position: fixed;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
          pointer-events: none;
          z-index: 0;
          opacity: 0.25;
        }
        
        /* Override browser autofill styles to maintain dark theme */
        input:-webkit-autofill,
        input:-webkit-autofill:hover,
        input:-webkit-autofill:focus,
        input:-webkit-autofill:active,
        select:-webkit-autofill,
        select:-webkit-autofill:hover,
        select:-webkit-autofill:focus,
        select:-webkit-autofill:active {
          -webkit-background-clip: text;
          -webkit-text-fill-color: #ffffff;
          transition: background-color 5000s ease-in-out 0s;
          box-shadow: inset 0 0 20px 20px rgba(255, 255, 255, 0.04);
        }
      `}</style>

      {/* ── Ambient glows ── */}
      <Glow className="w-[500px] h-[500px] bg-indigo-600/9 -top-40 right-0" />
      <Glow className="w-[400px] h-[400px] bg-emerald-500/8 bottom-0 -left-20" />
      <Glow className="w-[300px] h-[300px] bg-amber-500/6 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />

      {/* ── Back to home ── */}
      <div className="absolute top-6 left-6 z-20">
        <Link href="/">
          <button className="flex items-center gap-2 px-4 py-2 border border-white/10 bg-white/4 backdrop-blur-md rounded-xl text-sm text-gray-400 hover:text-white hover:border-white/20 transition-colors">
            <ArrowLeft size={15} />
            Back to Home
          </button>
        </Link>
      </div>

      {/* ── WC badge ── */}
      <div className="absolute top-6 right-6 z-20 hidden md:flex items-center gap-2 rounded-full border border-amber-500/25 bg-amber-500/8 px-4 py-1.5">
        <span className="text-sm">🏆</span>
        <span className="text-[10px] font-bold text-amber-300 uppercase tracking-widest">
          FIFA World Cup 2026
        </span>
      </div>

      {/* ── Signup card ── */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="grain-bg relative z-10 w-full max-w-[440px]"
      >
        <div className="rounded-2xl border border-white/8 bg-[#0d1120]/90 backdrop-blur-xl p-8 shadow-[0_24px_80px_rgba(0,0,0,0.5)]">
          {/* Card header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-4">
              <span className="text-2xl">⚽</span>
              <span className="text-lg font-black text-white">
                Goal<span className="text-emerald-400">ytics</span>
              </span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white mb-1.5">
              Create Account
            </h1>
            <p className="text-gray-500 text-sm">
              Join and start predicting all 104 WC matches
            </p>
          </div>

          {/* Signup form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Error alert */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-2.5 rounded-xl border border-red-500/25 bg-red-500/8 px-4 py-3"
              >
                <span className="text-red-400 mt-0.5 flex-shrink-0 text-sm">
                  ⚠
                </span>
                <p className="text-sm text-red-300 leading-snug">{error}</p>
              </motion.div>
            )}

            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block">
                Full Name
              </label>
              <div className="relative">
                <User
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600"
                  size={16}
                />
                <input
                  type="text"
                  placeholder="e.g. Rijan Karki"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/8 bg-white/4 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 focus:bg-white/6 transition-colors disabled:opacity-50"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600"
                  size={16}
                />
                <input
                  type="email"
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/8 bg-white/4 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 focus:bg-white/6 transition-colors disabled:opacity-50"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Gender */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                required
                disabled={isLoading}
                className="w-full px-4 py-3 rounded-xl border border-white/8 bg-white/4 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-colors appearance-none cursor-pointer disabled:opacity-50"
              >
                <option value="" disabled className="bg-[#0d1120]">
                  Select gender
                </option>
                <option value="male" className="bg-[#0d1120] text-white">
                  Male
                </option>
                <option value="female" className="bg-[#0d1120] text-white">
                  Female
                </option>
                <option value="other" className="bg-[#0d1120] text-white">
                  Other
                </option>
              </select>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block">
                Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600"
                  size={16}
                />
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setIsPasswordFocused(true)}
                  onBlur={() => setIsPasswordFocused(false)}
                  className="w-full pl-10 pr-11 py-3 rounded-xl border border-white/8 bg-white/4 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 focus:bg-white/6 transition-colors disabled:opacity-50"
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-300 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Password requirements checklist — appears on focus */}
            <AnimatePresence>
              {isPasswordFocused && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="rounded-xl border border-white/6 bg-white/3 p-4 space-y-2">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">
                      Password Requirements
                    </p>
                    {requirements.map((req, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2.5 text-xs"
                      >
                        {req.val ? (
                          <Check
                            size={13}
                            className="text-emerald-400 flex-shrink-0"
                          />
                        ) : (
                          <X
                            size={13}
                            className="text-gray-600 flex-shrink-0"
                          />
                        )}
                        <span
                          className={
                            req.val ? "text-emerald-400" : "text-gray-500"
                          }
                        >
                          {req.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block">
                Confirm Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600"
                  size={16}
                />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`w-full pl-10 pr-11 py-3 rounded-xl border bg-white/4 text-white text-sm placeholder-gray-600 focus:outline-none focus:bg-white/6 transition-colors disabled:opacity-50 ${confirmBorder}`}
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  disabled={isLoading}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-300 transition-colors"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={16} />
                  ) : (
                    <Eye size={16} />
                  )}
                </button>
              </div>
              {/* Mismatch warning */}
              {confirmPassword && !passwordsMatch && (
                <p className="text-[11px] text-red-400 mt-1">
                  Passwords do not match.
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={!passwordsMatch || !allRequirementsMet || isLoading}
              className="mt-2 w-full rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-white/8 disabled:text-gray-600 disabled:cursor-not-allowed py-3 text-sm font-black text-black transition-all shadow-[0_4px_20px_rgba(52,211,153,0.25)] hover:shadow-[0_6px_28px_rgba(52,211,153,0.35)] flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={18} /> Creating
                  Account…
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-white/6" />
            <span className="text-[10px] text-gray-600 uppercase tracking-widest">
              Have an account?
            </span>
            <div className="flex-1 h-px bg-white/6" />
          </div>

          {/* Login link */}
          <Link href="/login">
            <button className="w-full rounded-xl border border-white/10 bg-white/3 hover:bg-white/8 py-3 text-sm font-semibold text-gray-300 hover:text-white transition-colors">
              Sign In Instead
            </button>
          </Link>
        </div>

        {/* Footer note */}
        <p className="text-center text-[11px] text-gray-700 mt-5">
          © 2026 Goalytics · FIFA World Cup 2026 Prediction Platform
        </p>
      </motion.div>
    </div>
  );
}
