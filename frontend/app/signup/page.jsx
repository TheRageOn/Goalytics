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
  HelpCircle,
  Check,
  X,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { registerUser, saveToken, saveUser } from "@/lib/api";

export default function Signup() {
  const router = useRouter();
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

  /* Password strength validation rules */
  const requirements = [
    { label: "At least 6 characters", val: password.length >= 6 },
    { label: "At least one capital letter", val: /[A-Z]/.test(password) },
    { label: "At least one number", val: /[0-9]/.test(password) },
    {
      label: "At least one special character (@, $, !, etc.)",
      val: /[@$!%*?&]/.test(password),
    },
  ];

  const passwordsMatch = password && password === confirmPassword;
  const allRequirementsMet = requirements.every((r) => r.val);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    /* Validate password requirements */
    if (!allRequirementsMet) {
      setError("Please meet all password requirements");
      return;
    }

    if (!passwordsMatch) {
      setError("Passwords do not match");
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

      /* Save authentication data */
      saveToken(response.token);
      saveUser(response.user);

      /* New users go to user dashboard */
      router.push("/user/dashboard");
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#050816] text-white flex items-center justify-center overflow-hidden px-4 py-12">
      {/* Background glow effect */}
      <div
        className="
          absolute
          bottom-[-100px]
          right-[-100px]
          w-[600px]
          h-[600px]
          bg-green-500/10
          rounded-full
          blur-[150px]
          pointer-events-none
        "
      ></div>

      {/* Back to home button */}
      <div className="absolute top-6 left-6 z-10">
        <Link href="/">
          <button className="flex items-center gap-2 px-4 py-2 border border-white/10 bg-white/5 backdrop-blur-md rounded-full text-sm text-gray-300 hover:text-green-400 hover:border-green-400/50 transition">
            <ArrowLeft size={16} />
            Back to Home
          </button>
        </Link>
      </div>

      {/* Signup card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="
          relative
          z-10
          bg-white/5
          backdrop-blur-xl
          p-8
          md:p-10
          rounded-3xl
          w-full
          max-w-[450px]
          border
          border-white/10
          shadow-2xl
        "
      >
        {/* Card header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-gray-200 to-green-400 bg-clip-text text-transparent">
            Create Account
          </h1>
          <p className="text-gray-400 text-sm mt-2">
            Join Goalytics today and start dominating predictions
          </p>
        </div>

        {/* Signup form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Error alert */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-sm text-red-400"
            >
              {error}
            </motion.div>
          )}

          {/* Full name input */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block ml-1">
              Full Name
            </label>
            <div className="relative flex items-center">
              <User className="absolute left-4 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-green-400/70 focus:ring-1 focus:ring-green-400/30 transition-all duration-300"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Email input */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block ml-1">
              Email Address
            </label>
            <div className="relative flex items-center">
              <Mail className="absolute left-4 text-gray-400" size={18} />
              <input
                type="email"
                placeholder="name@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-green-400/70 focus:ring-1 focus:ring-green-400/30 transition-all duration-300"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Gender select */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block ml-1">
              Gender
            </label>
            <div className="relative flex items-center">
              <HelpCircle className="absolute left-4 text-gray-400" size={18} />
              <select
                className="w-full pl-12 pr-10 py-3 bg-black/40 border border-white/10 rounded-xl text-gray-300 focus:outline-none focus:border-green-400/70 focus:ring-1 focus:ring-green-400/30 transition-all duration-300 appearance-none cursor-pointer"
                required
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                disabled={isLoading}
              >
                <option value="" disabled hidden>
                  Select Gender
                </option>
                <option value="male" className="bg-[#050816] text-white">
                  Male
                </option>
                <option value="female" className="bg-[#050816] text-white">
                  Female
                </option>
                <option value="other" className="bg-[#050816] text-white">
                  Other
                </option>
              </select>
              <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 border-l border-t border-gray-400 w-2 h-2 rotate-[135deg]"></div>
            </div>
          </div>

          {/* Password input */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block ml-1">
              Password
            </label>
            <div className="relative flex items-center">
              <Lock className="absolute left-4 text-gray-400" size={18} />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="new-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setIsPasswordFocused(true)}
                onBlur={() => setIsPasswordFocused(false)}
                className="w-full pl-12 pr-12 py-3 bg-black/40 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-green-400/70 focus:ring-1 focus:ring-green-400/30 transition-all duration-300"
                required
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 text-gray-400 hover:text-gray-300 transition"
                disabled={isLoading}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Password requirements checklist */}
          <AnimatePresence>
            {isPasswordFocused && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-black/30 border border-white/5 rounded-xl p-3.5 space-y-2 overflow-hidden"
              >
                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  Password Requirements
                </p>
                {requirements.map((req, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs">
                    {req.val ? (
                      <Check size={14} className="text-green-400" />
                    ) : (
                      <X size={14} className="text-gray-500" />
                    )}
                    <span
                      className={
                        req.val ? "text-green-400/90" : "text-gray-400"
                      }
                    >
                      {req.label}
                    </span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Confirm password input */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block ml-1">
              Confirm Password
            </label>
            <div className="relative flex items-center">
              <Lock className="absolute left-4 text-gray-400" size={18} />
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                autoComplete="new-password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`w-full pl-12 pr-12 py-3 bg-black/40 border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-1 transition-all duration-300 ${
                  confirmPassword
                    ? passwordsMatch
                      ? "border-green-400/70 focus:ring-green-400/30"
                      : "border-red-500/70 focus:ring-red-500/30"
                    : "border-white/10 focus:border-green-400/70 focus:ring-green-400/30"
                }`}
                required
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 text-gray-400 hover:text-gray-300 transition"
                disabled={isLoading}
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {confirmPassword && !passwordsMatch && (
              <p className="text-xs text-red-400 ml-1 mt-1">
                Passwords do not match
              </p>
            )}
          </div>

          {/* Submit button */}
          <motion.button
            whileHover={!isLoading ? { scale: 1.02 } : {}}
            whileTap={!isLoading ? { scale: 0.98 } : {}}
            type="submit"
            disabled={!passwordsMatch || !allRequirementsMet || isLoading}
            className="
              mt-4
              w-full
              bg-green-400
              text-black
              py-3.5
              rounded-xl
              font-bold
              shadow-[0_4px_20px_rgba(74,222,128,0.2)]
              hover:shadow-[0_4px_25px_rgba(74,222,128,0.4)]
              disabled:bg-gray-600
              disabled:text-gray-400
              disabled:shadow-none
              disabled:cursor-not-allowed
              transition-all
              duration-300
              flex
              items-center
              justify-center
              gap-2
            "
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Creating Account...
              </>
            ) : (
              "Create Account"
            )}
          </motion.button>
        </form>

        {/* Link to login */}
        <p className="mt-8 text-center text-sm text-gray-400">
          Already have an account?
          <Link
            href="/login"
            className="text-green-400 font-semibold ml-2 hover:underline transition-all"
          >
            Login
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
