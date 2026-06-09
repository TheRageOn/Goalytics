/*
 * Login Page — Goalytics FIFA World Cup 2026
 * Authenticates users with email/password. Redirects to dashboard based on role.
 * WC-themed design with ambient glows, grain texture, and password visibility toggle.
 */

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, Mail, Loader2, Eye, EyeOff } from "lucide-react";
import { loginUser, saveToken, saveUser } from "@/lib/api";

/* Ambient radial glow blob — purely decorative depth effect */
function Glow({ className }) {
  return (
    <div
      className={`pointer-events-none absolute rounded-full blur-[120px] ${className}`}
    />
  );
}

export default function Login() {
  const router = useRouter();

  /* Form state */
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  /* Submit handler — calls auth API then redirects by role */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      const response = await loginUser({ email, password });

      /* Save authentication data to localStorage */
      saveToken(response.token);
      saveUser(response.user);

      /* Redirect based on user role */
      const destination =
        response.user?.role === "Admin"
          ? "/admin/dashboard"
          : "/user/dashboard";
      router.push(destination);
    } catch (err) {
      setError(err.message || "Login failed. Please check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#080c1a] text-white flex items-center justify-center overflow-hidden px-4 py-8">
      {/* Grain texture overlay — adds premium print-like depth */}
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
        input:-webkit-autofill:active {
          -webkit-background-clip: text;
          -webkit-text-fill-color: #ffffff;
          transition: background-color 5000s ease-in-out 0s;
          box-shadow: inset 0 0 20px 20px rgba(255, 255, 255, 0.04);
        }
      `}</style>

      {/* Ambient background glows */}
      <Glow className="w-[500px] h-[500px] bg-emerald-500/10 -top-40 -left-40" />
      <Glow className="w-[400px] h-[400px] bg-indigo-600/8 bottom-0 right-0" />
      <Glow className="w-[300px] h-[300px] bg-amber-500/6 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />

      {/* Back to home button */}
      <div className="absolute top-4 sm:top-6 left-4 sm:left-6 z-20">
        <Link href="/">
          <button className="flex items-center gap-2 px-3.5 sm:px-4 py-2 border border-white/10 bg-white/4 backdrop-blur-md rounded-xl text-xs sm:text-sm text-gray-400 hover:text-white hover:border-white/20 transition-colors whitespace-nowrap">
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">Back to Home</span>
            <span className="sm:hidden">Back</span>
          </button>
        </Link>
      </div>

      {/* FIFA World Cup 2026 badge — desktop only */}
      <div className="absolute top-4 sm:top-6 right-4 sm:right-6 z-20 hidden md:flex items-center gap-2 rounded-full border border-amber-500/25 bg-amber-500/8 px-4 py-1.5">
        <span className="text-sm">🏆</span>
        <span className="text-[10px] font-bold text-amber-300 uppercase tracking-widest">
          FIFA World Cup 2026
        </span>
      </div>

      {/* Login card */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="grain-bg relative z-10 w-full max-w-[420px]"
      >
        <div className="rounded-2xl border border-white/8 bg-[#0d1120]/90 backdrop-blur-xl p-6 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.5)]">
          {/* Card header with logo */}
          <div className="text-center mb-7 sm:mb-8">
            <div className="flex items-center justify-center gap-2 mb-4">
              <span className="text-2xl">⚽</span>
              <span className="text-lg font-black text-white">
                Goal<span className="text-emerald-400">ytics</span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mb-1.5">
              Welcome Back
            </h1>
            <p className="text-gray-500 text-xs sm:text-sm">
              Sign in to your prediction account
            </p>
          </div>

          {/* Login form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Error alert — appears on failed login */}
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

            {/* Email input */}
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

            {/* Password input with show/hide toggle */}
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
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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

            {/* Submit button — disabled while loading */}
            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 w-full rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-white/8 disabled:text-gray-600 disabled:cursor-not-allowed py-3 text-sm font-black text-black transition-all shadow-[0_4px_20px_rgba(52,211,153,0.25)] hover:shadow-[0_6px_28px_rgba(52,211,153,0.35)] flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  Signing In…
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5 sm:my-6">
            <div className="flex-1 h-px bg-white/6" />
            <span className="text-[10px] text-gray-600 uppercase tracking-widest">
              New to Goalytics?
            </span>
            <div className="flex-1 h-px bg-white/6" />
          </div>

          {/* Create account link */}
          <Link href="/signup">
            <button className="w-full rounded-xl border border-white/10 bg-white/3 hover:bg-white/8 py-3 text-sm font-semibold text-gray-300 hover:text-white transition-colors">
              Create Free Account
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
