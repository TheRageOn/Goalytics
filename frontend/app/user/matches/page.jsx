/*
 * User Matches Page
 * Displays available matches for predictions with filtering by stage and status.
 * Allows users to view match details and make predictions.
 */

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { fetchMatches, getToken, getUser } from "@/lib/api";

const PAGE_SIZE = 10;
const STAGE_OPTIONS = [
  "All Stages",
  "Group Stage",
  "Round of 32",
  "Round of 16",
  "Quarter final",
  "Semi Final",
  "Third Place",
  "Final",
];

// Format match date into readable string
function formatDate(dateString) {
  return new Date(dateString).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Render flag — URL image or emoji fallback
function renderFlag(flag) {
  if (!flag) return <span className="text-3xl">🏳️</span>;
  if (flag.startsWith("http") || flag.startsWith("//")) {
    return (
      <img
        src={flag}
        alt="flag"
        className="w-14 h-10 object-cover rounded-md shadow"
      />
    );
  }
  return <span className="text-3xl">{flag}</span>;
}

// Status element — Live animation, Finished label, or predict button
function MatchStatusAction({ match, onNavigate }) {
  const now = new Date();
  const matchDate = new Date(match.matchDate);
  const isPredictable = matchDate > now && match.status === "Not Started";

  if (match.status === "Live") {
    return (
      // Pulsing red LIVE badge — opacity animates via CSS keyframes
      <div className="flex flex-col items-center gap-1.5">
        <div className="flex items-center gap-2 rounded-full bg-red-500/15 border border-red-500/30 px-4 py-2">
          <span
            className="h-2 w-2 rounded-full bg-red-500 flex-shrink-0"
            style={{ animation: "livePulse 1.4s ease-in-out infinite" }}
          />
          <span className="text-xs font-black uppercase tracking-widest text-red-400">
            Live
          </span>
        </div>
        <style>{`
          @keyframes livePulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.2; }
          }
        `}</style>
      </div>
    );
  }

  if (match.status === "Finished") {
    return (
      <div className="flex flex-col items-center gap-1">
        {/* Final score if available */}
        {match.homeScore !== null && match.homeScore !== undefined && (
          <div className="flex items-center gap-2 text-2xl font-black tabular-nums text-white">
            <span>{match.homeScore}</span>
            <span className="text-gray-600 text-lg">–</span>
            <span>{match.awayScore}</span>
          </div>
        )}
        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
          Finished
        </span>
      </div>
    );
  }

  // Not Started — show predict button
  if (isPredictable) {
    return (
      <button
        onClick={onNavigate}
        className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs font-bold text-white transition-colors shadow-[0_4px_16px_rgba(99,102,241,0.25)] whitespace-nowrap"
      >
        View & Predict
      </button>
    );
  }

  // Not started but date has passed without status update
  return (
    <span className="text-[10px] font-bold uppercase tracking-widest text-sky-400">
      Upcoming
    </span>
  );
}

// Individual match card — responsive layout and text sizing
function MatchCard({ match }) {
  const router = useRouter();

  return (
    <div className="rounded-2xl border border-white/6 bg-[#111629] hover:border-white/10 hover:bg-[#141a2e] transition-all duration-150">
      <div className="px-4 sm:px-6 py-5">
        {/* Top meta row — responsive text sizing and wrapping */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4 mb-4">
          <div className="flex flex-wrap items-center gap-2 text-[9px] sm:text-[10px] text-gray-500">
            {match.group && (
              <>
                <span className="font-semibold text-gray-400">
                  {match.group}
                </span>
                <span className="hidden sm:inline text-gray-700">·</span>
              </>
            )}
            <span className="font-semibold text-gray-400">
              {match.stage || "World Cup 2026"}
            </span>
            {match.venue && (
              <>
                <span className="hidden sm:inline text-gray-700">·</span>
                <span className="text-gray-500">
                  {match.venue}
                  {match.city ? `, ${match.city}` : ""}
                </span>
              </>
            )}
          </div>
          <span className="text-[9px] sm:text-[10px] text-gray-500 whitespace-nowrap">
            {formatDate(match.matchDate)}
          </span>
        </div>

        {/* Teams + status — adjusts from 3-column to stacked on mobile */}
        <div className="grid grid-cols-3 sm:grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-4">
          {/* Home team */}
          <div className="flex flex-col items-center gap-1.5 sm:gap-2 text-center">
            <div className="flex h-12 sm:h-14 md:h-16 w-12 sm:w-14 md:w-16 items-center justify-center rounded-lg sm:rounded-xl bg-white/5 ring-1 ring-white/6 text-2xl sm:text-3xl">
              {renderFlag(match.homeTeamFlag)}
            </div>
            <span className="text-[11px] sm:text-sm font-bold text-white leading-tight line-clamp-2">
              {match.homeTeam}
            </span>
            <span className="text-[8px] sm:text-[9px] text-gray-600 uppercase tracking-widest font-semibold">
              Home
            </span>
          </div>

          {/* Centre: status action — responsive button and badge sizing */}
          <div className="flex flex-col items-center gap-1 min-w-fit">
            <MatchStatusAction
              match={match}
              onNavigate={() => router.push(`/user/matches/${match._id}`)}
            />
          </div>

          {/* Away team */}
          <div className="flex flex-col items-center gap-1.5 sm:gap-2 text-center">
            <div className="flex h-12 sm:h-14 md:h-16 w-12 sm:w-14 md:w-16 items-center justify-center rounded-lg sm:rounded-xl bg-white/5 ring-1 ring-white/6 text-2xl sm:text-3xl">
              {renderFlag(match.awayTeamFlag)}
            </div>
            <span className="text-[11px] sm:text-sm font-bold text-white leading-tight line-clamp-2">
              {match.awayTeam}
            </span>
            <span className="text-[8px] sm:text-[9px] text-gray-600 uppercase tracking-widest font-semibold">
              Away
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function Matches() {
  const router = useRouter();
  const [matches, setMatches] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedStage, setSelectedStage] = useState("All Stages");

  // Auth guard + load all matches sorted by date
  useEffect(() => {
    const token = getToken();
    const user = getUser();
    if (!token || !user) {
      router.push("/login");
      return;
    }

    (async () => {
      try {
        setLoading(true);
        const data = await fetchMatches();
        const sorted = (data.data || []).sort(
          (a, b) => new Date(a.matchDate) - new Date(b.matchDate),
        );
        setMatches(sorted);
      } catch (err) {
        setError(err.message || "Unable to load matches");
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  // Filter by stage
  const filteredMatches = useMemo(() => {
    if (selectedStage === "All Stages") return matches;
    return matches.filter((m) => m.stage === selectedStage);
  }, [matches, selectedStage]);

  const totalPages = Math.max(1, Math.ceil(filteredMatches.length / PAGE_SIZE));

  // Current page slice
  const currentMatches = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredMatches.slice(start, start + PAGE_SIZE);
  }, [filteredMatches, page]);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* ── Page header — responsive text sizing ── */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-2 sm:space-y-2.5"
      >
        <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.35em] text-emerald-400">
          Matchday
        </p>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
          All Matches
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 max-w-xl leading-relaxed">
          Browse every fixture sorted by date. Click a match to view details and
          submit your prediction.
        </p>
      </motion.section>

      {/* ── Stage filter toolbar — responsive layout ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 flex-wrap">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full sm:w-auto">
          <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-gray-500">
            Stage
          </span>
          <select
            value={selectedStage}
            onChange={(e) => {
              setSelectedStage(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-white/10 bg-[#111629] text-white text-sm px-3.5 py-2.5 sm:py-2 focus:outline-none focus:border-white/20 transition-colors w-full sm:w-auto"
          >
            {STAGE_OPTIONS.map((s) => (
              <option key={s} value={s} className="bg-[#111629] text-white">
                {s}
              </option>
            ))}
          </select>
          {!loading && (
            <span className="text-xs text-gray-600 tabular-nums whitespace-nowrap">
              {filteredMatches.length} matches
            </span>
          )}
        </div>
      </div>

      {/* ── Content ── */}
      {loading ? (
        <div className="flex items-center justify-center py-20 sm:py-28 gap-4 text-gray-600">
          <div className="h-8 w-8 rounded-full border-2 border-white/15 border-t-white/60 animate-spin" />
          <span className="text-xs sm:text-sm">Loading matches…</span>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 sm:p-10 text-center text-red-300 text-xs sm:text-sm">
          {error}
        </div>
      ) : filteredMatches.length === 0 ? (
        <div className="rounded-2xl border border-white/6 bg-[#111629] p-8 sm:p-16 text-center space-y-3">
          <div className="text-4xl">📋</div>
          <p className="text-base font-bold text-white">No matches found</p>
          <p className="text-xs sm:text-sm text-gray-500">
            Try a different stage filter.
          </p>
        </div>
      ) : (
        <div className="space-y-6 sm:space-y-8">
          {/* Match cards */}
          <div className="space-y-3 sm:space-y-4">
            {currentMatches.map((match) => (
              <MatchCard key={match._id} match={match} />
            ))}
          </div>

          {/* Pagination — responsive button sizing */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
              <span className="text-xs sm:text-xs text-gray-600 tabular-nums">
                Page {page} of {totalPages} · {filteredMatches.length} matches
              </span>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full sm:w-auto">
                <button
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-xl border border-white/8 bg-white/3 hover:bg-white/8 px-4 py-2 text-xs font-semibold text-gray-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors w-full sm:w-auto"
                >
                  ← Prev
                </button>
                <div className="flex items-center justify-center gap-1 overflow-x-auto">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(
                      (n) =>
                        n === 1 || n === totalPages || Math.abs(n - page) <= 1,
                    )
                    .reduce((acc, n, idx, arr) => {
                      if (idx > 0 && n - arr[idx - 1] > 1) acc.push("…");
                      acc.push(n);
                      return acc;
                    }, [])
                    .map((n, i) =>
                      n === "…" ? (
                        <span
                          key={`d${i}`}
                          className="px-1.5 text-xs text-gray-600"
                        >
                          …
                        </span>
                      ) : (
                        <button
                          key={n}
                          onClick={() => setPage(n)}
                          className={`h-8 w-8 text-xs font-bold rounded-lg transition-colors ${page === n ? "bg-indigo-600 text-white" : "border border-white/8 bg-white/3 hover:bg-white/8 text-gray-500"}`}
                        >
                          {n}
                        </button>
                      ),
                    )}
                </div>
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-xl border border-white/8 bg-white/3 hover:bg-white/8 px-4 py-2 text-xs font-semibold text-gray-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors w-full sm:w-auto"
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
