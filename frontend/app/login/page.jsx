 /*
 * Login Page — Enhanced Goalytics Design
 * Matches landing page aesthetic with stadium canvas, Bebas Neue typography, and gold accents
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

  /* Form state */
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  /* Submit handler */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      const response = await loginUser({ email, password });
      saveToken(response.token);
      saveUser(response.user);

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
    <div className="relative min-h-screen text-white flex items-center justify-center overflow-hidden px-4 py-8">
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

      {/* Back to home button */}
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
            <span className="hidden sm:inline">Back to Home</span>
            <span className="sm:hidden">Back</span>
          </button>
        </Link>
      </div>

      {/* FIFA World Cup 2026 badge */}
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

      {/* Login card */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-[440px]"
      >
        <div 
          style={{
            background: 'linear-gradient(135deg, rgba(26, 24, 0, 0.95) 0%, rgba(15, 14, 10, 0.95) 100%)',
            border: '1px solid rgba(201, 168, 76, 0.2)',
            boxShadow: '0 24px 80px rgba(0, 0, 0, 0.5), 0 0 80px rgba(201, 168, 76, 0.1)',
          }}
          className="rounded-xl backdrop-blur-xl p-8 sm:p-10"
        >
          {/* Card header with logo */}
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
              WELCOME BACK
            </h1>
            <p 
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '13px',
                color: 'var(--g-muted)',
              }}
            >
              Sign in to your tactical prediction account
            </p>
          </div>

          {/* Login form */}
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

            {/* Email input */}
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

            {/* Password input */}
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
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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

            {/* Submit button */}
            <div className="pt-3">
              <button
                type="submit"
                disabled={isLoading}
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '15px',
                  letterSpacing: '0.1em',
                  background: isLoading ? 'rgba(74, 69, 53, 0.5)' : 'var(--g-gold)',
                  color: isLoading ? 'rgba(168, 159, 133, 0.6)' : 'var(--g-black)',
                  boxShadow: isLoading ? 'none' : '0 4px 24px rgba(201, 168, 76, 0.35)',
                  border: isLoading ? '1px solid rgba(201, 168, 76, 0.15)' : '1px solid var(--g-gold)',
                }}
                className="w-full rounded-lg py-4 font-bold transition-all hover:shadow-[0_6px_32px_rgba(201,168,76,0.5)] hover:brightness-110 disabled:cursor-not-allowed disabled:hover:brightness-100 disabled:hover:shadow-none flex items-center justify-center gap-2"
              >
                {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  SIGNING IN…
                </>
              ) : (
                "SIGN IN"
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
              New to Goalytics?
            </span>
            <div style={{ background: 'rgba(201, 168, 76, 0.1)' }} className="flex-1 h-px" />
          </div>

          {/* Create account link */}
          <Link href="/signup">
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
              Create Free Account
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
