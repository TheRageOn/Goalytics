/*
 * Login Page
 * Authenticates users with email/password. Redirects to dashboard based on role.
 * Includes password visibility toggle and error handling.
 */

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, Mail, Loader2, Eye, EyeOff } from "lucide-react";
import { loginUser, saveToken, saveUser } from "@/lib/api";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await loginUser({ email, password });

      /* Save authentication data */
      saveToken(response.token);
      saveUser(response.user);

      /* Redirect based on user role */
      const destination =
        response.user?.role === "Admin"
          ? "/admin/dashboard"
          : "/user/dashboard";
      router.push(destination);
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#050816] text-white flex items-center justify-center overflow-hidden px-4 py-8">
      {/* Background glow effect */}
      <div className="absolute top-[-100px] left-[-100px] w-[600px] h-[600px] bg-green-500/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Back to home button */}
      <div className="absolute top-4 sm:top-6 left-4 sm:left-6 z-10">
        <Link href="/">
          <button className="flex items-center gap-2 px-3.5 sm:px-4 py-2 border border-white/10 bg-white/5 backdrop-blur-md rounded-full text-xs sm:text-sm text-gray-300 hover:text-green-400 hover:border-green-400/50 transition whitespace-nowrap">
            <ArrowLeft size={14} className="sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Back to Home</span>
            <span className="sm:hidden">Back</span>
          </button>
        </Link>
      </div>

      {/* Glassmorphic login card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 bg-white/5 backdrop-blur-xl p-6 sm:p-8 md:p-10 rounded-2xl sm:rounded-3xl w-full max-w-[420px] border border-white/10 shadow-2xl"
      >
        {/* Card header */}
        <div className="text-center mb-6 sm:mb-8">
          <motion.h1
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, duration: 0.3 }}
            className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-white via-gray-200 to-green-400 bg-clip-text text-transparent"
          >
            Welcome Back
          </motion.h1>
          <p className="text-gray-400 text-xs sm:text-sm mt-2">
            Enter your details to access your Goalytics locker
          </p>
        </div>

        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          {/* Error alert */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 sm:p-4 text-xs sm:text-sm text-red-400"
            >
              {error}
            </motion.div>
          )}

          {/* Email input */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block ml-1">
              Email Address
            </label>
            <div className="relative flex items-center">
              <Mail className="absolute left-3.5 sm:left-4 text-gray-400 w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              <input
                type="email"
                placeholder="name@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 sm:pl-12 pr-4 py-3 sm:py-3.5 bg-black/40 border border-white/10 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:border-green-400/70 focus:ring-1 focus:ring-green-400/30 transition-all duration-300"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Password input */}
          <div className="space-y-2">
            <div className="flex justify-between items-center px-1">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">
                Password
              </label>
              <a
                href="#"
                className="text-xs text-green-400/80 hover:text-green-400 transition"
              >
                Forgot?
              </a>
            </div>
            <div className="relative flex items-center">
              <Lock className="absolute left-3.5 sm:left-4 text-gray-400 w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 sm:pl-12 pr-11 sm:pr-12 py-3 sm:py-3.5 bg-black/40 border border-white/10 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:border-green-400/70 focus:ring-1 focus:ring-green-400/30 transition-all duration-300"
                required
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 sm:right-4 text-gray-400 hover:text-gray-300 transition w-4 h-4 sm:w-[18px] sm:h-[18px]"
                disabled={isLoading}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Submit button */}
          <motion.button
            whileHover={!isLoading ? { scale: 1.02 } : {}}
            whileTap={!isLoading ? { scale: 0.98 } : {}}
            type="submit"
            disabled={isLoading}
            className="mt-2 w-full bg-green-400 text-black py-3 sm:py-3.5 rounded-xl font-bold text-sm sm:text-base shadow-[0_4px_20px_rgba(74,222,128,0.2)] hover:shadow-[0_4px_25px_rgba(74,222,128,0.4)] transition-all duration-300 disabled:bg-gray-600 disabled:text-gray-400 disabled:shadow-none disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin w-4 h-4 sm:w-5 sm:h-5" size={20} />
                <span>Signing In...</span>
              </>
            ) : (
              "Sign In"
            )}
          </motion.button>
        </form>

        {/* Link to signup */}
        <p className="mt-6 sm:mt-8 text-center text-xs sm:text-sm text-gray-400">
          Don't have an account?
          <Link
            href="/signup"
            className="text-green-400 font-semibold ml-1.5 hover:underline transition-all"
          >
            Create account
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
