/*
 * Landing Page — Goalytics FIFA World Cup 2026
 * Hero prediction platform homepage with WC theme, animations, and CTAs.
 * Uses Framer Motion for orchestrated reveals and CSS for ambient effects.
 */

"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useRef } from "react";

/* ─── Animation variants ──────────────────────────────────────────────────── */

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] },
  }),
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

/* ─── Static data ─────────────────────────────────────────────────────────── */

/* Nation flags shown in the ticker — confirmed WC 2026 qualifiers + hosts */
const NATIONS = [
  { flag: "🇺🇸", name: "USA" },
  { flag: "🇲🇽", name: "Mexico" },
  { flag: "🇨🇦", name: "Canada" },
  { flag: "🇧🇷", name: "Brazil" },
  { flag: "🇦🇷", name: "Argentina" },
  { flag: "🇫🇷", name: "France" },
  { flag: "🇩🇪", name: "Germany" },
  { flag: "🇪🇸", name: "Spain" },
  { flag: "🇵🇹", name: "Portugal" },
  { flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", name: "England" },
  { flag: "🇮🇹", name: "Italy" },
  { flag: "🇳🇱", name: "Netherlands" },
  { flag: "🇯🇵", name: "Japan" },
  { flag: "🇰🇷", name: "South Korea" },
  { flag: "🇲🇦", name: "Morocco" },
  { flag: "🇸🇳", name: "Senegal" },
  { flag: "🇦🇺", name: "Australia" },
  { flag: "🇧🇪", name: "Belgium" },
  { flag: "🇺🇾", name: "Uruguay" },
  { flag: "🇨🇴", name: "Colombia" },
  { flag: "🇪🇨", name: "Ecuador" },
  { flag: "🇵🇪", name: "Peru" },
  { flag: "🇨🇱", name: "Chile" },
  { flag: "🇸🇦", name: "Saudi Arabia" },
];

/* Scoring system cards */
const SCORING = [
  {
    points: "2",
    label: "Correct Outcome",
    desc: "Predict the right winner or a draw and earn base points.",
    color: "from-sky-500/20 to-sky-600/10",
    border: "border-sky-500/25",
    pt: "text-sky-300",
  },
  {
    points: "10",
    label: "Exact Scoreline",
    desc: "Nail the precise final score and maximise your haul.",
    color: "from-amber-500/20 to-amber-600/10",
    border: "border-amber-500/25",
    pt: "text-amber-300",
  },
];

/* How it works steps */
const STEPS = [
  {
    n: "01",
    icon: "🔐",
    title: "Create Account",
    desc: "Sign up in seconds — free to join, forever.",
  },
  {
    n: "02",
    icon: "🔍",
    title: "Browse Fixtures",
    desc: "All 104 group stage and knockout matches in one place.",
  },
  {
    n: "03",
    icon: "🎯",
    title: "Submit Prediction",
    desc: "Pick the winner or go for the exact scoreline.",
  },
  {
    n: "04",
    icon: "🏆",
    title: "Climb the Ranks",
    desc: "Rack up points and battle to the top of the leaderboard.",
  },
];

/* Corrected tournament stats */
const STATS = [
  { value: "104", label: "Total Matches" },
  { value: "48", label: "Nations" },
  { value: "3×", label: "Prediction attempts" },
  { value: "10", label: "pts for exact score" },
];

/* WC 2026 host cities shown as a visual accent strip */
const HOST_CITIES = [
  "New York",
  "Los Angeles",
  "Dallas",
  "San Francisco",
  "Seattle",
  "Miami",
  "Atlanta",
  "Kansas City",
  "Boston",
  "Houston",
  "Toronto",
  "Vancouver",
  "Guadalajara",
  "Mexico City",
  "Monterrey",
];

/* ─── Subcomponents ───────────────────────────────────────────────────────── */

/*
 * Scrolling nations ticker — infinite CSS loop of confirmed WC 2026 nations.
 * Duplicated to create seamless wrap. No fake fixture data.
 */
function NationsTicker() {
  const all = [...NATIONS, ...NATIONS];
  return (
    <div className="relative overflow-hidden py-3 border-y border-white/8">
      {/* Fade edges */}
      <div className="pointer-events-none absolute left-0 top-0 h-full w-20 bg-gradient-to-r from-[#080c1a] to-transparent z-10" />
      <div className="pointer-events-none absolute right-0 top-0 h-full w-20 bg-gradient-to-l from-[#080c1a] to-transparent z-10" />
      <div
        className="flex gap-0"
        style={{ animation: "tickerScroll 36s linear infinite" }}
      >
        {all.map((n, i) => (
          <div
            key={i}
            className="flex items-center gap-2 px-6 flex-shrink-0 border-r border-white/6"
          >
            <span className="text-xl leading-none">{n.flag}</span>
            <span className="text-xs font-bold text-gray-300 whitespace-nowrap">
              {n.name}
            </span>
          </div>
        ))}
      </div>
      <style>{`
        @keyframes tickerScroll {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}

/*
 * Real football SVG — classic black-and-white hexagon/pentagon pattern.
 * Animates with a gentle bob and slow spin.
 */
function RealFootball() {
  return (
    <motion.div
      animate={{ y: [0, -16, 0], rotate: [0, 6, -6, 0] }}
      transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
      className="select-none flex items-center justify-center"
      style={{ filter: "drop-shadow(0 24px 48px rgba(0,0,0,0.6))" }}
    >
      <svg
        viewBox="0 0 200 200"
        width="clamp(140px, 16vw, 200px)"
        height="clamp(140px, 16vw, 200px)"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Base white sphere */}
        <defs>
          <radialGradient id="ballGrad" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#e0e0e0" />
            <stop offset="100%" stopColor="#9a9a9a" />
          </radialGradient>
          <radialGradient id="shinGrad" cx="35%" cy="28%" r="30%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.9)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </radialGradient>
          <clipPath id="ballClip">
            <circle cx="100" cy="100" r="92" />
          </clipPath>
        </defs>

        {/* Sphere base */}
        <circle cx="100" cy="100" r="92" fill="url(#ballGrad)" />

        {/* Classic soccer panel pattern — clipped to sphere */}
        <g clipPath="url(#ballClip)" fill="#1a1a1a" opacity="0.88">
          {/* Centre pentagon */}
          <polygon points="100,62 118,74 112,94 88,94 82,74" />
          {/* Top left */}
          <polygon points="62,48 82,54 82,74 62,68 54,56" />
          {/* Top right */}
          <polygon points="138,48 146,56 138,68 118,74 118,54" />
          {/* Left */}
          <polygon points="50,82 62,68 82,74 88,94 72,106 54,98" />
          {/* Right */}
          <polygon points="150,82 146,98 128,106 112,94 118,74 138,68" />
          {/* Bottom left */}
          <polygon points="72,106 88,94 88,116 76,128 58,120" />
          {/* Bottom right */}
          <polygon points="128,106 142,120 124,128 112,116 112,94" />
          {/* Bottom centre */}
          <polygon points="88,116 112,116 118,134 100,142 82,134" />
        </g>

        {/* Specular highlight */}
        <circle cx="100" cy="100" r="92" fill="url(#shinGrad)" />

        {/* Outer ring shadow */}
        <circle
          cx="100"
          cy="100"
          r="92"
          fill="none"
          stroke="#00000030"
          strokeWidth="3"
        />
      </svg>
    </motion.div>
  );
}

/*
 * Scoring card — points awarded for each prediction type.
 */
function ScoringCard({ points, label, desc, color, border, pt }) {
  return (
    <motion.div
      variants={fadeUp}
      className={`relative rounded-2xl border ${border} bg-gradient-to-br ${color} p-6 backdrop-blur-sm overflow-hidden`}
    >
      <div className={`text-5xl font-black tabular-nums ${pt} mb-2`}>
        {points}
      </div>
      <div className="text-sm font-bold text-white mb-1">{label}</div>
      <div className="text-xs text-gray-400 leading-relaxed">{desc}</div>
      {/* Large decorative number watermark */}
      <div
        className={`absolute -right-2 -bottom-4 text-[80px] font-black ${pt} opacity-5 select-none leading-none`}
      >
        {points}
      </div>
    </motion.div>
  );
}

/*
 * How-it-works step card with step number watermark.
 */
function StepCard({ n, icon, title, desc, i }) {
  return (
    <motion.div
      variants={fadeUp}
      custom={i}
      className="relative rounded-2xl border border-white/8 bg-white/3 p-6 hover:border-white/15 hover:bg-white/5 transition-all duration-200"
    >
      {/* Step number watermark */}
      <div className="absolute top-4 right-5 text-5xl font-black text-white/4 select-none leading-none">
        {n}
      </div>
      <div className="text-3xl mb-4">{icon}</div>
      <div className="text-sm font-bold text-white mb-1.5">{title}</div>
      <div className="text-xs text-gray-400 leading-relaxed">{desc}</div>
    </motion.div>
  );
}

/*
 * Ambient radial glow blob — purely decorative depth effect.
 */
function Glow({ className }) {
  return (
    <div
      className={`pointer-events-none absolute rounded-full blur-[120px] ${className}`}
    />
  );
}

/* ─── Main landing page ───────────────────────────────────────────────────── */

export default function Home() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  /* Subtle parallax — hero content drifts up slightly on scroll */
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);

  return (
    <div className="min-h-screen bg-[#080c1a] text-white overflow-x-hidden font-sans">
      {/* ── Global styles: grain texture + ticker keyframe ── */}
      <style>{`
        @keyframes grainShift {
          0%, 100% { background-position: 0 0; }
          25%  { background-position: -5% -5%; }
          50%  { background-position:  5%  5%; }
          75%  { background-position: -5%  5%; }
        }
        .grain::after {
          content: "";
          position: fixed;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
          pointer-events: none;
          z-index: 0;
          opacity: 0.3;
          animation: grainShift 8s steps(2) infinite;
        }
      `}</style>

      <div className="grain">
        {/* ── Navigation ── */}
        <motion.nav
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative z-30 flex items-center justify-between px-6 md:px-12 py-5 border-b border-white/6 bg-[#080c1a]/80 backdrop-blur-xl sticky top-0"
        >
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <span className="text-xl">⚽</span>
            <span className="text-xl font-black tracking-tight text-white">
              Goal<span className="text-emerald-400">ytics</span>
            </span>
          </div>

          {/* WC 2026 badge — desktop only */}
          <div className="hidden md:flex items-center gap-2 rounded-full border border-amber-500/25 bg-amber-500/8 px-4 py-1.5">
            <span className="text-sm">🏆</span>
            <span className="text-[11px] font-bold text-amber-300 uppercase tracking-widest">
              FIFA World Cup 2026
            </span>
          </div>

          {/* Auth links */}
          <div className="flex items-center gap-3">
            <Link href="/login">
              <button className="rounded-xl border border-white/12 bg-white/4 hover:bg-white/8 px-4 py-2 text-sm font-semibold text-gray-200 transition-colors">
                Login
              </button>
            </Link>
            <Link href="/signup">
              <button className="rounded-xl bg-emerald-500 hover:bg-emerald-400 px-5 py-2 text-sm font-bold text-black transition-colors shadow-[0_4px_20px_rgba(52,211,153,0.25)]">
                Sign Up Free
              </button>
            </Link>
          </div>
        </motion.nav>

        {/* ── Hero section ── */}
        <section
          ref={heroRef}
          className="relative min-h-[92vh] flex flex-col justify-center overflow-hidden"
        >
          {/* Ambient glows */}
          <Glow className="w-[700px] h-[700px] bg-emerald-500/8 -top-40 -left-40" />
          <Glow className="w-[500px] h-[500px] bg-amber-500/7 top-10 right-0" />
          <Glow className="w-[400px] h-[400px] bg-indigo-600/10 bottom-0 left-1/3" />

          {/* Vertical centre guide line */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-32 bg-gradient-to-b from-transparent via-white/8 to-transparent" />

          <motion.div
            style={{ y: heroY }}
            className="relative z-10 max-w-6xl mx-auto px-6 md:px-12 pt-16 pb-12 w-full"
          >
            <div className="grid md:grid-cols-2 gap-12 items-center">
              {/* ── Left: copy block ── */}
              <motion.div variants={stagger} initial="hidden" animate="show">
                {/* Tournament pill */}
                <motion.div
                  variants={fadeUp}
                  custom={0}
                  className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/8 px-4 py-2 mb-6"
                >
                  <span className="text-base">🏆</span>
                  <span className="text-xs font-bold text-amber-300 uppercase tracking-widest">
                    USA · Canada · Mexico 2026
                  </span>
                </motion.div>

                {/* Headline */}
                <motion.h1
                  variants={fadeUp}
                  custom={1}
                  className="text-5xl md:text-6xl font-black leading-[1.05] tracking-tight"
                >
                  Predict Every
                  <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-emerald-400 to-teal-400">
                    World Cup
                  </span>
                  <br />
                  Moment.
                </motion.h1>

                {/* Subheading */}
                <motion.p
                  variants={fadeUp}
                  custom={2}
                  className="mt-5 text-gray-400 text-base leading-relaxed max-w-md"
                >
                  Predict outcomes and exact scores across all 104 matches. Earn
                  points, climb the leaderboard, and prove you know football
                  better than anyone.
                </motion.p>

                {/* Scoring mini-cards */}
                <motion.div
                  variants={fadeUp}
                  custom={3}
                  className="mt-6 flex gap-3 flex-wrap"
                >
                  <div className="flex items-center gap-2 rounded-xl border border-sky-500/25 bg-sky-500/8 px-4 py-2.5">
                    <span className="text-xl font-black text-sky-300">2</span>
                    <div>
                      <div className="text-[10px] font-bold text-white uppercase tracking-widest">
                        pts
                      </div>
                      <div className="text-[10px] text-gray-500">
                        Correct Outcome
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/8 px-4 py-2.5">
                    <span className="text-xl font-black text-amber-300">
                      10
                    </span>
                    <div>
                      <div className="text-[10px] font-bold text-white uppercase tracking-widest">
                        pts
                      </div>
                      <div className="text-[10px] text-gray-500">
                        Exact Scoreline
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl border border-indigo-500/25 bg-indigo-500/8 px-4 py-2.5">
                    <span className="text-xl font-black text-indigo-300">
                      3×
                    </span>
                    <div>
                      <div className="text-[10px] font-bold text-white uppercase tracking-widest">
                        tries
                      </div>
                      <div className="text-[10px] text-gray-500">Per match</div>
                    </div>
                  </div>
                </motion.div>

                {/* CTA buttons */}
                <motion.div
                  variants={fadeUp}
                  custom={4}
                  className="mt-8 flex gap-3 flex-wrap"
                >
                  <Link href="/signup">
                    <button className="rounded-xl bg-emerald-500 hover:bg-emerald-400 px-7 py-3.5 text-sm font-black text-black transition-all shadow-[0_6px_28px_rgba(52,211,153,0.3)] hover:shadow-[0_8px_32px_rgba(52,211,153,0.4)] hover:-translate-y-0.5">
                      Start Predicting — Free
                    </button>
                  </Link>
                  <Link href="/login">
                    <button className="rounded-xl border border-white/12 bg-white/4 hover:bg-white/8 px-7 py-3.5 text-sm font-semibold text-white transition-colors">
                      Sign In
                    </button>
                  </Link>
                </motion.div>
              </motion.div>

              {/* ── Right: real football SVG ── */}
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  delay: 0.4,
                  duration: 0.7,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex flex-col items-center justify-center gap-8"
              >
                <RealFootball />

                {/* Host cities strip */}
                <div className="text-center space-y-2">
                  <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">
                    16 Host Cities
                  </p>
                  <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 max-w-xs">
                    {HOST_CITIES.slice(0, 9).map((city) => (
                      <span key={city} className="text-[11px] text-gray-500">
                        {city}
                      </span>
                    ))}
                    <span className="text-[11px] text-gray-600">+ 7 more</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </section>

        {/* ── Nations ticker — all confirmed WC 2026 nations ── */}
        <NationsTicker />

        {/* ── Tournament stats bar ── */}
        <section className="relative py-14 border-b border-white/6">
          <Glow className="w-[600px] h-[300px] bg-indigo-600/6 top-0 left-1/2 -translate-x-1/2" />
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            className="max-w-4xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {STATS.map(({ value, label }, i) => (
              <motion.div
                key={label}
                variants={fadeUp}
                custom={i}
                className="text-center"
              >
                <div className="text-4xl font-black text-white tabular-nums">
                  {value}
                </div>
                <div className="text-xs text-gray-500 uppercase tracking-widest mt-1 font-bold">
                  {label}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* ── Scoring system ── */}
        <section className="relative py-24">
          <Glow className="w-[500px] h-[400px] bg-amber-500/6 top-10 right-0" />
          <div className="max-w-4xl mx-auto px-6">
            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              variants={stagger}
            >
              <motion.p
                variants={fadeUp}
                className="text-[10px] font-bold uppercase tracking-[0.3em] text-emerald-400 mb-3"
              >
                Scoring System
              </motion.p>
              <motion.h2
                variants={fadeUp}
                custom={1}
                className="text-3xl font-black mb-2 tracking-tight"
              >
                Two Ways to Win Points
              </motion.h2>
              <motion.p
                variants={fadeUp}
                custom={2}
                className="text-gray-500 text-sm mb-10 max-w-md leading-relaxed"
              >
                Every match gives you two scoring opportunities — pick the right
                outcome for a solid return, or go for the exact score and clean
                up.
              </motion.p>

              <div className="grid md:grid-cols-2 gap-4">
                {SCORING.map((s) => (
                  <ScoringCard key={s.label} {...s} />
                ))}
              </div>

              {/* 3-update reminder strip */}
              <motion.div
                variants={fadeUp}
                custom={3}
                className="mt-4 rounded-2xl border border-indigo-500/20 bg-indigo-600/8 p-5 flex items-center gap-4"
              >
                <span className="text-3xl flex-shrink-0">🔄</span>
                <div>
                  <div className="text-sm font-bold text-white mb-0.5">
                    Change your mind? You get 3 attempts per match.
                  </div>
                  <div className="text-xs text-gray-400 leading-relaxed">
                    Update your prediction up to 3 times total before kick-off.
                    Use your attempts wisely.
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ── How it works ── */}
        <section className="relative py-24 border-t border-white/6">
          <Glow className="w-[500px] h-[400px] bg-emerald-500/6 bottom-0 left-0" />
          <div className="max-w-4xl mx-auto px-6">
            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              variants={stagger}
            >
              <motion.p
                variants={fadeUp}
                className="text-[10px] font-bold uppercase tracking-[0.3em] text-amber-400 mb-3"
              >
                How It Works
              </motion.p>
              <motion.h2
                variants={fadeUp}
                custom={1}
                className="text-3xl font-black mb-10 tracking-tight"
              >
                Four Steps to Glory
              </motion.h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {STEPS.map((s, i) => (
                  <StepCard key={s.n} {...s} i={i} />
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── Tournament scale section — replaces fake fixtures ── */}
        <section className="relative py-24 border-t border-white/6">
          <Glow className="w-[600px] h-[400px] bg-indigo-600/7 top-0 right-0" />
          <div className="max-w-4xl mx-auto px-6">
            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              variants={stagger}
            >
              <motion.p
                variants={fadeUp}
                className="text-[10px] font-bold uppercase tracking-[0.3em] text-indigo-400 mb-3"
              >
                The Tournament
              </motion.p>
              <motion.h2
                variants={fadeUp}
                custom={1}
                className="text-3xl font-black mb-2 tracking-tight"
              >
                The Biggest World Cup Ever.
              </motion.h2>
              <motion.p
                variants={fadeUp}
                custom={2}
                className="text-gray-500 text-sm mb-10 leading-relaxed max-w-lg"
              >
                FIFA World Cup 2026 is the first ever 48-team tournament — 104
                matches across 16 host cities in three countries. Every single
                match is available to predict on Goalytics.
              </motion.p>

              {/* Stage breakdown cards */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[
                  {
                    stage: "Group Stage",
                    matches: "72",
                    icon: "🏟️",
                    desc: "12 groups of 4 nations",
                  },
                  {
                    stage: "Round of 32",
                    matches: "16",
                    icon: "⚔️",
                    desc: "First knockout round",
                  },
                  {
                    stage: "Round of 16",
                    matches: "8",
                    icon: "🔥",
                    desc: "Last 16 clashes",
                  },
                  {
                    stage: "Quarter Finals",
                    matches: "4",
                    icon: "💥",
                    desc: "Top 8 battle it out",
                  },
                  {
                    stage: "Semi Finals",
                    matches: "2",
                    icon: "🌟",
                    desc: "Four nations remain",
                  },
                  {
                    stage: "Final",
                    matches: "1",
                    icon: "🏆",
                    desc: "The world watches",
                  },
                ].map((s, i) => (
                  <motion.div
                    key={s.stage}
                    variants={fadeUp}
                    custom={i}
                    className="rounded-2xl border border-white/6 bg-[#111629] hover:border-white/12 hover:bg-[#141a2e] transition-all duration-150 p-5"
                  >
                    <div className="text-2xl mb-3">{s.icon}</div>
                    <div className="text-2xl font-black tabular-nums text-white mb-0.5">
                      {s.matches}
                    </div>
                    <div className="text-xs font-bold text-gray-300 mb-1">
                      {s.stage}
                    </div>
                    <div className="text-[11px] text-gray-600">{s.desc}</div>
                  </motion.div>
                ))}
              </div>

              {/* Sign-up CTA at bottom of section */}
              <motion.div
                variants={fadeUp}
                custom={7}
                className="mt-8 rounded-2xl border border-emerald-500/20 bg-emerald-500/6 p-6 flex flex-col md:flex-row items-center justify-between gap-4"
              >
                <div>
                  <div className="text-sm font-bold text-white mb-1">
                    Predict all 104 matches from day one.
                  </div>
                  <div className="text-xs text-gray-400">
                    Sign up free and get full access to every fixture the moment
                    you join.
                  </div>
                </div>
                <Link href="/signup" className="flex-shrink-0">
                  <button className="rounded-xl bg-emerald-500 hover:bg-emerald-400 px-6 py-3 text-sm font-black text-black transition-colors whitespace-nowrap shadow-[0_4px_20px_rgba(52,211,153,0.2)]">
                    Join Now — Free
                  </button>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ── Final CTA ── */}
        <section className="relative py-28 border-t border-white/6 overflow-hidden">
          {/* Stadium radial light effect */}
          <Glow className="w-[800px] h-[600px] bg-emerald-500/10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          <Glow className="w-[400px] h-[400px] bg-amber-500/8 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={stagger}
            className="relative z-10 max-w-2xl mx-auto px-6 text-center"
          >
            <motion.div
              variants={fadeUp}
              custom={0}
              className="text-6xl mb-6 select-none"
            >
              🏆
            </motion.div>
            <motion.h2
              variants={fadeUp}
              custom={1}
              className="text-4xl md:text-5xl font-black tracking-tight mb-4 leading-tight"
            >
              The World Cup
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-teal-400">
                Starts With You.
              </span>
            </motion.h2>
            <motion.p
              variants={fadeUp}
              custom={2}
              className="text-gray-400 text-sm leading-relaxed mb-8 max-w-md mx-auto"
            >
              104 matches. 48 nations. 16 cities. One platform to predict them
              all. Join Goalytics and prove your football knowledge on the
              biggest stage ever.
            </motion.p>
            <motion.div
              variants={fadeUp}
              custom={3}
              className="flex items-center justify-center gap-4 flex-wrap"
            >
              <Link href="/signup">
                <button className="rounded-xl bg-emerald-500 hover:bg-emerald-400 px-8 py-4 text-sm font-black text-black transition-all shadow-[0_6px_32px_rgba(52,211,153,0.35)] hover:shadow-[0_8px_40px_rgba(52,211,153,0.45)] hover:-translate-y-0.5">
                  Join Goalytics — Free
                </button>
              </Link>
              <Link href="/login">
                <button className="rounded-xl border border-white/12 bg-white/4 hover:bg-white/8 px-8 py-4 text-sm font-semibold text-white transition-colors">
                  Already have an account
                </button>
              </Link>
            </motion.div>
          </motion.div>
        </section>

        {/* ── Footer ── */}
        <footer className="relative border-t border-white/6 py-8 px-6">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-base">⚽</span>
              <span className="text-sm font-black text-white">
                Goal<span className="text-emerald-400">ytics</span>
              </span>
            </div>
            <p className="text-xs text-gray-600 text-center">
              © 2026 Goalytics · FIFA World Cup 2026 Prediction Platform · Not
              affiliated with FIFA
            </p>
            <div className="flex items-center gap-4 text-xs text-gray-600">
              <Link
                href="/login"
                className="hover:text-gray-300 transition-colors"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="hover:text-gray-300 transition-colors"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
