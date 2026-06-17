/*
 * Signup Page — Enhanced Goalytics Design
 * User registration with real-time password validation
 * Matches landing page aesthetic with stadium canvas and gold accents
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

  /* Confirm password border color logic */
  const confirmBorderColor = !confirmPassword
    ? 'rgba(201, 168, 76, 0.15)'
    : passwordsMatch
      ? 'rgba(201, 168, 76, 0.55)'
      : 'rgba(139, 32, 32, 0.55)';

  /* Submit handler */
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

  return (
    <div className="relative min-h-screen text-white flex items-center justify-center overflow-hidden px-4 py-12">
      {/* Simplified dark background with subtle gradient */}
      <div 
        style={{
          position: 'fixed',
          inset: 0,
          background: 'linear-gradient(135deg, #0A0906 0%, #1A1800 50%, #0F0E0A 100%)',
          zIndex: 0,
        }}
      />
      
      {/* Subtle animated particles overlay */}
      <div 
        style={{
          position: 'fixed',
          inset: 0,
          backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(201, 168, 76, 0.15) 1px, transparent 0)',
          backgroundSize: '40px 40px',
          opacity: 0.3,
          zIndex: 0,
          animation: 'drift 20s linear infinite',
        }}
      />
      
      <style>{`
        @keyframes drift {
          0% { background-position: 0 0; }
          100% { background-position: 40px 40px; }
        }
      `}</style>

      {/* Back to home */}
      <div className="absolute top-6 left-6 z-[9999]">
        <Link href="/">
          <button 
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '11px',
              fontWeight: 500,
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
            }}
            className="flex items-center gap-2 px-4 py-2 border border-white/10 bg-black/40 backdrop-blur-xl rounded text-gray-400 hover:text-white hover:border-[var(--g-gold)]/30 transition-all hover:bg-black/60"
          >
            <ArrowLeft size={14} />
            Back to Home
          </button>
        </Link>
      </div>

      {/* WC badge */}
      <div 
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '10px',
          fontWeight: 600,
          letterSpacing: '0.15em',
        }}
        className="absolute top-6 right-6 z-[9999] hidden md:flex items-center gap-2 rounded-full border border-[var(--g-gold)]/30 bg-[var(--g-mid)]/80 backdrop-blur-xl px-4 py-1.5"
      >
        <span className="text-sm">⚽</span>
        <span style={{ color: 'var(--g-gold)' }} className="uppercase">
          FIFA World Cup 2026
        </span>
      </div>

      {/* Signup card */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-[480px]"
      >
        <div 
          style={{
            background: 'linear-gradient(135deg, rgba(26, 24, 0, 0.95) 0%, rgba(15, 14, 10, 0.95) 100%)',
            border: '1px solid rgba(201, 168, 76, 0.2)',
            boxShadow: '0 24px 80px rgba(0, 0, 0, 0.5), 0 0 80px rgba(201, 168, 76, 0.1)',
          }}
          className="rounded-xl backdrop-blur-xl p-8 sm:p-10"
        >
          {/* Card header */}
          <div className="text-center mb-8">
            <motion.div 
              className="flex items-center justify-center gap-2 mb-6"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <span className="text-3xl">⚽</span>
              <span 
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '28px',
                  letterSpacing: '0.05em',
                  color: 'var(--g-cream)',
                }}
              >
                GOALYTICS
              </span>
            </motion.div>
            <h1 
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(32px, 5vw, 42px)',
                color: 'var(--g-cream)',
                letterSpacing: '0.02em',
              }}
              className="mb-2"
            >
              CREATE ACCOUNT
            </h1>
            <p 
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '13px',
                color: 'var(--g-muted)',
              }}
            >
              Join and predict all 104 World Cup matches
            </p>
          </div>

          {/* Signup form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Error alert */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  background: 'rgba(139, 32, 32, 0.15)',
                  border: '1px solid rgba(139, 32, 32, 0.3)',
                }}
                className="flex items-start gap-3 rounded-lg px-4 py-3"
              >
                <span className="text-[var(--g-rust)] mt-0.5 flex-shrink-0 text-sm">⚠</span>
                <p style={{ color: 'var(--g-cream)', fontSize: '13px' }} className="leading-snug">{error}</p>
              </motion.div>
            )}

            {/* Full Name */}
            <div className="space-y-2.5">
              <label 
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '10px',
                  fontWeight: 600,
                  color: 'var(--g-text)',
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                }}
                className="block"
              >
                Full Name
              </label>
              <div className="relative">
                <User
                  className="absolute left-4 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--g-muted)' }}
                  size={16}
                />
                <input
                  type="text"
                  placeholder="e.g. Marcus V91"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="g-input"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2.5">
              <label 
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '10px',
                  fontWeight: 600,
                  color: 'var(--g-text)',
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                }}
                className="block"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="absolute left-4 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--g-muted)' }}
                  size={16}
                />
                <input
                  type="email"
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="g-input"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Gender */}
            <div className="space-y-2.5">
              <label 
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '10px',
                  fontWeight: 600,
                  color: 'var(--g-text)',
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                }}
                className="block"
              >
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                required
                disabled={isLoading}
                className="g-input g-select"
                style={{ appearance: 'none', cursor: 'pointer' }}
              >
                <option value="" disabled style={{ background: 'var(--g-dark)' }}>
                  Select gender
                </option>
                <option value="male" style={{ background: 'var(--g-dark)', color: 'var(--g-cream)' }}>
                  Male
                </option>
                <option value="female" style={{ background: 'var(--g-dark)', color: 'var(--g-cream)' }}>
                  Female
                </option>
                <option value="other" style={{ background: 'var(--g-dark)', color: 'var(--g-cream)' }}>
                  Other
                </option>
              </select>
            </div>

            {/* Password */}
            <div className="space-y-2.5">
              <label 
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '10px',
                  fontWeight: 600,
                  color: 'var(--g-text)',
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                }}
                className="block"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-4 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--g-muted)' }}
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
                  className="g-input"
                  style={{ paddingRight: '48px' }}
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                  style={{ color: 'var(--g-muted)' }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 hover:text-[var(--g-gold)] transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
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
                  className="overflow-hidden"
                >
                  <div 
                    style={{
                      border: '1px solid rgba(201, 168, 76, 0.15)',
                      background: 'rgba(26, 24, 0, 0.4)',
                    }}
                    className="rounded-lg p-4 space-y-2"
                  >
                    <p 
                      style={{
                        fontFamily: 'var(--font-body)',
                        fontSize: '10px',
                        fontWeight: 600,
                        color: 'var(--g-muted)',
                        letterSpacing: '0.15em',
                        textTransform: 'uppercase',
                      }}
                      className="mb-3"
                    >
                      Password Requirements
                    </p>
                    {requirements.map((req, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2.5"
                        style={{ fontFamily: 'var(--font-body)', fontSize: '12px' }}
                      >
                        {req.val ? (
                          <Check size={13} style={{ color: 'var(--g-gold)' }} className="flex-shrink-0" />
                        ) : (
                          <X size={13} style={{ color: 'var(--g-muted)' }} className="flex-shrink-0" />
                        )}
                        <span style={{ color: req.val ? 'var(--g-gold)' : 'var(--g-muted)' }}>
                          {req.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Confirm Password */}
            <div className="space-y-2.5">
              <label 
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '10px',
                  fontWeight: 600,
                  color: 'var(--g-text)',
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                }}
                className="block"
              >
                Confirm Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-4 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--g-muted)' }}
                  size={16}
                />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="g-input"
                  style={{ 
                    paddingRight: '48px',
                    borderColor: confirmBorderColor 
                  }}
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  disabled={isLoading}
                  style={{ color: 'var(--g-muted)' }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 hover:text-[var(--g-gold)] transition-colors"
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {confirmPassword && !passwordsMatch && (
                <p style={{ fontSize: '11px', color: 'var(--g-rust)' }} className="mt-1">
                  Passwords do not match.
                </p>
              )}
            </div>

            {/* Submit */}
            <div className="pt-3">
              <button
                type="submit"
                disabled={!passwordsMatch || !allRequirementsMet || isLoading}
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '15px',
                  letterSpacing: '0.1em',
                  background: (!passwordsMatch || !allRequirementsMet || isLoading) 
                    ? 'rgba(74, 69, 53, 0.5)' 
                    : 'var(--g-gold)',
                  color: (!passwordsMatch || !allRequirementsMet || isLoading) 
                    ? 'rgba(168, 159, 133, 0.6)' 
                    : 'var(--g-black)',
                  boxShadow: (!passwordsMatch || !allRequirementsMet || isLoading) 
                    ? 'none' 
                    : '0 4px 24px rgba(201, 168, 76, 0.35)',
                  border: (!passwordsMatch || !allRequirementsMet || isLoading)
                    ? '1px solid rgba(201, 168, 76, 0.15)'
                    : '1px solid var(--g-gold)',
                }}
                className="w-full rounded-lg py-4 font-bold transition-all hover:shadow-[0_6px_32px_rgba(201,168,76,0.5)] hover:brightness-110 disabled:cursor-not-allowed disabled:hover:brightness-100 disabled:hover:shadow-none flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    CREATING ACCOUNT…
                  </>
                ) : (
                  "CREATE ACCOUNT"
                )}
              </button>
            </div>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-7">
            <div style={{ background: 'rgba(201, 168, 76, 0.1)' }} className="flex-1 h-px" />
            <span 
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '10px',
                color: 'var(--g-muted)',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
              }}
            >
              Have an account?
            </span>
            <div style={{ background: 'rgba(201, 168, 76, 0.1)' }} className="flex-1 h-px" />
          </div>

          {/* Login link */}
          <Link href="/login">
            <button 
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '13px',
                fontWeight: 600,
                border: '1px solid rgba(201, 168, 76, 0.2)',
                background: 'rgba(26, 24, 0, 0.4)',
                color: 'var(--g-text)',
              }}
              className="w-full rounded-lg py-3.5 hover:bg-black/40 hover:text-[var(--g-gold)] hover:border-[var(--g-gold)]/40 transition-all"
            >
              Sign In Instead
            </button>
          </Link>
        </div>

        {/* Footer note */}
        <p 
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '11px',
            color: 'var(--g-muted)',
          }}
          className="text-center mt-6"
        >
          © 2026 GOALYTICS · THE THEATRE OF DATA
        </p>
      </motion.div>
    </div>
  );
}
