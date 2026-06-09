// /*
//  * User Matches Page
//  * Displays available matches for predictions with filtering by stage and status.
//  * Allows users to view match details and make predictions.
//  */
"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { fetchMatches, getToken, getUser } from "@/lib/api";

const PAGE_SIZE = 10;
const SIDEBAR_PAGE_SIZE = 8;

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

function formatDate(dateString) {
  return new Date(dateString).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDateCompact(dateString) {
  return new Date(dateString).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function formatTimeCompact(dateString) {
  return new Date(dateString).toLocaleString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function renderFlag(flag, size = "md") {
  const cls =
    size === "sm"
      ? "w-7 h-5 object-cover rounded shadow-sm"
      : size === "xs"
        ? "w-5 h-4 object-cover rounded shadow-sm"
        : "w-14 h-10 object-cover rounded shadow-sm";
  const emojiCls =
    size === "sm" ? "text-lg" : size === "xs" ? "text-sm" : "text-3xl";

  if (!flag) return <span className={emojiCls}>🏳️</span>;
  if (flag.startsWith("http") || flag.startsWith("//")) {
    return <img src={flag} alt="flag" className={cls} />;
  }
  return <span className={emojiCls}>{flag}</span>;
}

// ─── Live pulse badge ───────────────────────────────────────────────────────
function LiveBadge({ elapsed, compact = false }) {
  return (
    <>
      <style>{`
        @keyframes livePulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.15; }
        }
      `}</style>
      <div
        className={`flex items-center gap-1.5 rounded-full bg-red-500/15 border border-red-500/25 ${
          compact ? "px-2 py-0.5" : "px-4 py-2"
        }`}
      >
        <span
          className={`rounded-full bg-red-500 flex-shrink-0 ${compact ? "h-1.5 w-1.5" : "h-2 w-2"}`}
          style={{ animation: "livePulse 1.4s ease-in-out infinite" }}
        />
        <span
          className={`font-black uppercase tracking-widest text-red-400 ${compact ? "text-[8px]" : "text-xs"}`}
        >
          {elapsed ? `${elapsed}'` : "Live"}
        </span>
      </div>
    </>
  );
}

// ─── Centre status for main card ───────────────────────────────────────────
function MatchStatusAction({ match, onNavigate }) {
  const now = new Date();
  const matchDate = new Date(match.matchDate);
  const isPredictable = matchDate > now && match.status === "Not Started";

  if (match.status === "Live") {
    return (
      <div className="flex flex-col items-center gap-1.5">
        {/* Live score */}
        {match.homeScore !== null && match.homeScore !== undefined && (
          <div className="flex items-center gap-1.5 text-xl sm:text-2xl font-black tabular-nums text-white">
            <span>{match.homeScore}</span>
            <span className="text-red-400 text-base">–</span>
            <span>{match.awayScore}</span>
          </div>
        )}
        <LiveBadge elapsed={match.elapsed} />
      </div>
    );
  }

  if (match.status === "Finished") {
    return (
      <div className="flex flex-col items-center gap-1">
        {match.homeScore !== null && match.homeScore !== undefined && (
          <div className="flex items-center gap-2 text-xl sm:text-2xl font-black tabular-nums text-white">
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

  /* "Not Started" — always show the button */
  return (
    <button
      onClick={onNavigate}
      className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3 sm:px-4 py-2 sm:py-2.5 text-[11px] sm:text-xs font-bold text-white transition-colors shadow-[0_4px_16px_rgba(99,102,241,0.25)] whitespace-nowrap"
    >
      {isPredictable ? "View & Predict" : "View Match"}
    </button>
  );
}

// ─── Full match card (main feed) ────────────────────────────────────────────
function MatchCard({ match }) {
  const router = useRouter();

  return (
    <div className="rounded-2xl border border-white/6 bg-[#111629] hover:border-white/10 hover:bg-[#141a2e] transition-all duration-150">
      <div className="px-4 sm:px-6 py-5">
        {/* Meta row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-4 mb-4">
          <div className="flex flex-wrap items-center gap-2 text-[9px] sm:text-[10px] text-gray-500">
            {match.group && (
              <>
                <span className="font-semibold text-gray-400">
                  {match.group}
                </span>
                <span className="text-gray-700">·</span>
              </>
            )}
            {match.venue && (
              <span className="text-gray-500">
                {match.venue}
                {match.city ? `, ${match.city}` : ""}
              </span>
            )}
          </div>
          <span className="text-[9px] sm:text-[10px] text-gray-500 whitespace-nowrap">
            {formatDate(match.matchDate)}
          </span>
        </div>

        {/* Teams + centre */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
          <div className="flex flex-col items-center gap-1.5 sm:gap-2 text-center">
            <div className="flex h-10 w-10 sm:h-14 md:h-16 sm:w-14 md:w-16 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/6">
              {renderFlag(match.homeTeamFlag)}
            </div>
            <span className="text-[10px] sm:text-sm font-bold text-white leading-tight line-clamp-2">
              {match.homeTeam}
            </span>
            <span className="text-[8px] sm:text-[9px] text-gray-600 uppercase tracking-widest font-semibold">
              Home
            </span>
          </div>

          <div className="flex flex-col items-center gap-1 px-1 sm:px-2">
            <MatchStatusAction
              match={match}
              onNavigate={() => router.push(`/user/matches/${match._id}`)}
            />
          </div>

          <div className="flex flex-col items-center gap-1.5 sm:gap-2 text-center">
            <div className="flex h-10 w-10 sm:h-14 md:h-16 sm:w-14 md:w-16 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/6">
              {renderFlag(match.awayTeamFlag)}
            </div>
            <span className="text-[10px] sm:text-sm font-bold text-white leading-tight line-clamp-2">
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

// ─── Single result row in sidebar ───────────────────────────────────────────
function ResultRow({ match }) {
  const homeWon =
    match.homeScore !== null &&
    match.awayScore !== null &&
    match.homeScore > match.awayScore;
  const awayWon =
    match.homeScore !== null &&
    match.awayScore !== null &&
    match.awayScore > match.homeScore;
  const hasFinalScore =
    match.homeScore !== null && match.homeScore !== undefined;

  return (
    <div className="px-3 py-2.5 hover:bg-white/[0.03] transition-colors rounded-xl mx-1 group">
      {/* Date + group label */}
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[8px] font-bold uppercase tracking-wider text-gray-700">
          {match.group}
        </span>
        <span className="text-[8px] text-gray-700 tabular-nums">
          {formatDateCompact(match.matchDate)}
        </span>
      </div>

      {/* Home row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {renderFlag(match.homeTeamFlag, "xs")}
          <span
            className={`text-[11px] font-bold truncate transition-colors ${
              homeWon ? "text-white" : "text-gray-500"
            }`}
          >
            {match.homeTeam}
          </span>
        </div>
        <span
          className={`text-xs font-black tabular-nums flex-shrink-0 ${
            homeWon ? "text-white" : "text-gray-500"
          }`}
        >
          {hasFinalScore ? match.homeScore : "-"}
        </span>
      </div>

      {/* Away row */}
      <div className="flex items-center justify-between gap-2 mt-1">
        <div className="flex items-center gap-2 min-w-0">
          {renderFlag(match.awayTeamFlag, "xs")}
          <span
            className={`text-[11px] font-bold truncate transition-colors ${
              awayWon ? "text-white" : "text-gray-500"
            }`}
          >
            {match.awayTeam}
          </span>
        </div>
        <span
          className={`text-xs font-black tabular-nums flex-shrink-0 ${
            awayWon ? "text-white" : "text-gray-500"
          }`}
        >
          {hasFinalScore ? match.awayScore : "-"}
        </span>
      </div>

      {/* FT label */}
      <div className="mt-1.5 flex justify-end">
        <span className="text-[8px] font-bold uppercase tracking-widest text-gray-700">
          FT
        </span>
      </div>
    </div>
  );
}

// ─── Results sidebar panel ───────────────────────────────────────────────────
function ResultsSidebar({ matches }) {
  const [sPage, setSPage] = useState(1);

  const sorted = useMemo(
    () =>
      [...matches].sort(
        (a, b) => new Date(b.matchDate) - new Date(a.matchDate),
      ),
    [matches],
  );

  const totalPages = Math.max(1, Math.ceil(sorted.length / SIDEBAR_PAGE_SIZE));

  const current = useMemo(() => {
    const start = (sPage - 1) * SIDEBAR_PAGE_SIZE;
    return sorted.slice(start, start + SIDEBAR_PAGE_SIZE);
  }, [sorted, sPage]);

  if (matches.length === 0) return null;

  return (
    <div className="rounded-2xl border border-white/6 bg-[#0d1022] overflow-hidden flex flex-col">
      {/* Sidebar header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/5 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          {/* Trophy icon */}
          <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-amber-500/10">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path
                d="M6 1L7.5 4.5H11L8.5 6.5L9.5 10L6 8L2.5 10L3.5 6.5L1 4.5H4.5L6 1Z"
                fill="#f59e0b"
              />
            </svg>
          </div>
          <span className="text-xs font-black uppercase tracking-wider text-gray-300">
            Results
          </span>
        </div>
        <span className="text-[9px] font-bold tabular-nums text-gray-600 bg-white/5 px-2 py-0.5 rounded-full">
          {matches.length}
        </span>
      </div>

      {/* Scrollable rows */}
      <div className="flex-1 overflow-y-auto py-1 divide-y divide-white/[0.04]">
        {current.map((match) => (
          <ResultRow key={match._id} match={match} />
        ))}
      </div>

      {/* Sidebar pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-white/5 flex-shrink-0">
          <button
            disabled={sPage === 1}
            onClick={() => setSPage((p) => p - 1)}
            className="h-6 px-2.5 rounded-lg border border-white/8 bg-white/3 hover:bg-white/8 text-[10px] font-bold text-gray-500 disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
          >
            ←
          </button>
          <span className="text-[9px] text-gray-600 tabular-nums font-medium">
            {sPage} / {totalPages}
          </span>
          <button
            disabled={sPage === totalPages}
            onClick={() => setSPage((p) => p + 1)}
            className="h-6 px-2.5 rounded-lg border border-white/8 bg-white/3 hover:bg-white/8 text-[10px] font-bold text-gray-500 disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Mobile results tab (shown only on small screens) ────────────────────────
function MobileResultsTab({ matches }) {
  const [open, setOpen] = useState(false);
  const [sPage, setSPage] = useState(1);

  const sorted = useMemo(
    () =>
      [...matches].sort(
        (a, b) => new Date(b.matchDate) - new Date(a.matchDate),
      ),
    [matches],
  );

  const totalPages = Math.max(1, Math.ceil(sorted.length / 5));
  const current = useMemo(() => {
    const start = (sPage - 1) * 5;
    return sorted.slice(start, start + 5);
  }, [sorted, sPage]);

  if (matches.length === 0) return null;

  return (
    <div className="rounded-2xl border border-white/6 bg-[#0d1022] overflow-hidden lg:hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-amber-500/10">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path
                d="M6 1L7.5 4.5H11L8.5 6.5L9.5 10L6 8L2.5 10L3.5 6.5L1 4.5H4.5L6 1Z"
                fill="#f59e0b"
              />
            </svg>
          </div>
          <span className="text-xs font-black uppercase tracking-wider text-gray-300">
            Results
          </span>
          <span className="text-[9px] font-bold tabular-nums text-gray-600 bg-white/5 px-2 py-0.5 rounded-full">
            {matches.length}
          </span>
        </div>
        <motion.svg
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          className="text-gray-600 flex-shrink-0"
        >
          <path
            d="M2 5l5 5 5-5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.svg>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="mobile-results"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            style={{ overflow: "hidden" }}
          >
            <div className="border-t border-white/5 py-1 divide-y divide-white/[0.04]">
              {current.map((match) => (
                <ResultRow key={match._id} match={match} />
              ))}
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-2.5 border-t border-white/5">
                <button
                  disabled={sPage === 1}
                  onClick={() => setSPage((p) => p - 1)}
                  className="h-6 px-2.5 rounded-lg border border-white/8 bg-white/3 hover:bg-white/8 text-[10px] font-bold text-gray-500 disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
                >
                  ←
                </button>
                <span className="text-[9px] text-gray-600 tabular-nums font-medium">
                  {sPage} / {totalPages}
                </span>
                <button
                  disabled={sPage === totalPages}
                  onClick={() => setSPage((p) => p + 1)}
                  className="h-6 px-2.5 rounded-lg border border-white/8 bg-white/3 hover:bg-white/8 text-[10px] font-bold text-gray-500 disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
                >
                  →
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Pagination bar ──────────────────────────────────────────────────────────
function PaginationBar({ page, totalPages, total, onPrev, onNext, onPage }) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1)
    .reduce((acc, n, idx, arr) => {
      if (idx > 0 && n - arr[idx - 1] > 1) acc.push("…");
      acc.push(n);
      return acc;
    }, []);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
      <span className="text-xs text-gray-600 tabular-nums">
        Page {page} of {totalPages} · {total} matches
      </span>
      <div className="flex items-center gap-2">
        <button
          disabled={page === 1}
          onClick={onPrev}
          className="rounded-xl border border-white/8 bg-white/3 hover:bg-white/8 px-4 py-2 text-xs font-semibold text-gray-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          ← Prev
        </button>
        <div className="flex items-center gap-1">
          {pages.map((n, i) =>
            n === "…" ? (
              <span key={`d${i}`} className="px-1 text-xs text-gray-600">
                …
              </span>
            ) : (
              <button
                key={n}
                onClick={() => onPage(n)}
                className={`h-8 w-8 text-xs font-bold rounded-lg transition-colors ${
                  page === n
                    ? "bg-indigo-600 text-white"
                    : "border border-white/8 bg-white/3 hover:bg-white/8 text-gray-500"
                }`}
              >
                {n}
              </button>
            ),
          )}
        </div>
        <button
          disabled={page === totalPages}
          onClick={onNext}
          className="rounded-xl border border-white/8 bg-white/3 hover:bg-white/8 px-4 py-2 text-xs font-semibold text-gray-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          Next →
        </button>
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

  const { activeMatches, finishedMatches } = useMemo(() => {
    const filtered =
      selectedStage === "All Stages"
        ? matches
        : matches.filter(
            (m) => m.stage === selectedStage || m.group === selectedStage,
          );
    return {
      activeMatches: filtered.filter((m) => m.status !== "Finished"),
      finishedMatches: filtered.filter((m) => m.status === "Finished"),
    };
  }, [matches, selectedStage]);

  // Live floats to top, then sorted by date
  const sortedActive = useMemo(
    () =>
      [...activeMatches].sort((a, b) => {
        if (a.status === "Live" && b.status !== "Live") return -1;
        if (b.status === "Live" && a.status !== "Live") return 1;
        return new Date(a.matchDate) - new Date(b.matchDate);
      }),
    [activeMatches],
  );

  const totalPages = Math.max(1, Math.ceil(sortedActive.length / PAGE_SIZE));
  const currentMatches = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return sortedActive.slice(start, start + PAGE_SIZE);
  }, [sortedActive, page]);

  const liveCount = matches.filter((m) => m.status === "Live").length;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* ── Page header ── */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-2"
      >
        <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.35em] text-emerald-400">
          Matchday
        </p>
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
            All Matches
          </h1>
          {liveCount > 0 && <LiveBadge elapsed={null} compact={false} />}
        </div>
        <p className="text-xs sm:text-sm text-gray-500 max-w-xl leading-relaxed">
          Live and upcoming fixtures are in the main feed. Finished results are
          in the panel on the right.
        </p>
      </motion.section>

      {/* ── Stage filter ── */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-gray-500">
          Stage
        </span>
        <select
          value={selectedStage}
          onChange={(e) => {
            setSelectedStage(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-white/10 bg-[#111629] text-white text-sm px-3.5 py-2 focus:outline-none focus:border-white/20 transition-colors"
        >
          {STAGE_OPTIONS.map((s) => (
            <option key={s} value={s} className="bg-[#111629] text-white">
              {s}
            </option>
          ))}
        </select>
        {!loading && (
          <span className="text-xs text-gray-600 tabular-nums">
            {sortedActive.length} upcoming
            {finishedMatches.length > 0 && (
              <span className="text-gray-700">
                {" "}
                · {finishedMatches.length} finished
              </span>
            )}
          </span>
        )}
      </div>

      {/* ── Mobile: results accordion above feed ── */}
      {!loading && !error && <MobileResultsTab matches={finishedMatches} />}

      {/* ── Main content: two-column layout on lg+ ── */}
      {loading ? (
        <div className="flex items-center justify-center py-20 gap-4 text-gray-600">
          <div className="h-8 w-8 rounded-full border-2 border-white/15 border-t-white/60 animate-spin" />
          <span className="text-xs sm:text-sm">Loading matches…</span>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 sm:p-10 text-center text-red-300 text-xs sm:text-sm">
          {error}
        </div>
      ) : (
        <div className="flex gap-5 items-start">
          {/* ── LEFT: main feed ── */}
          <div className="flex-1 min-w-0 space-y-6">
            {/* Section label */}
            <div className="flex items-center gap-3">
              <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-gray-600">
                Live &amp; Upcoming
              </span>
              <div className="flex-1 h-px bg-white/5" />
              <span className="text-[9px] text-gray-700 tabular-nums">
                {sortedActive.length}
              </span>
            </div>

            {sortedActive.length === 0 ? (
              <div className="rounded-2xl border border-white/6 bg-[#111629] p-10 text-center space-y-3">
                <div className="text-4xl">🏁</div>
                <p className="text-base font-bold text-white">
                  All matches finished
                </p>
                <p className="text-xs text-gray-500">
                  Check the results panel →
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-3 sm:space-y-4">
                  {currentMatches.map((match) => (
                    <MatchCard key={match._id} match={match} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <PaginationBar
                    page={page}
                    totalPages={totalPages}
                    total={sortedActive.length}
                    onPrev={() => setPage((p) => p - 1)}
                    onNext={() => setPage((p) => p + 1)}
                    onPage={(n) => setPage(n)}
                  />
                )}
              </>
            )}
          </div>

          {/* ── RIGHT: sticky results sidebar (desktop only) ── */}
          {finishedMatches.length > 0 && (
            <div className="hidden lg:block w-64 xl:w-72 flex-shrink-0 sticky top-6 self-start max-h-[calc(100vh-5rem)] overflow-hidden flex flex-col">
              <ResultsSidebar matches={finishedMatches} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
