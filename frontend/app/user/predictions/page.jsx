/*
 * User Predictions Page
 * Displays user's predictions for all matches with ability to view and update predictions.
 */

"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { getUserPredictions, getToken } from "@/lib/api";

const PAGE_SIZE = 10;

/* Render flag image or emoji placeholder */
function renderFlag(flag) {
  if (!flag) return <span className="text-xl">🏳️</span>;
  if (flag.startsWith("http") || flag.startsWith("//")) {
    return (
      <img
        src={flag}
        alt="flag"
        className="w-8 h-5 object-cover rounded-sm flex-shrink-0"
      />
    );
  }
  return <span className="text-xl leading-none flex-shrink-0">{flag}</span>;
}

function OutcomeLabel({ pred, match }) {
  if (pred.predictedHomeScore === pred.predictedAwayScore) return "Draw";
  if (pred.predictedHomeScore > pred.predictedAwayScore)
    return `${match.homeTeam} Win`;
  return `${match.awayTeam} Win`;
}

function AttemptDots({ used }) {
  return (
    <div className="flex items-center gap-1.5">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className={`h-2 w-2 rounded-full ${i < used ? "bg-indigo-400" : "bg-white/10"}`}
        />
      ))}
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    "Not Started": "text-sky-400 bg-sky-500/10 border-sky-500/25",
    Live: "text-red-400 bg-red-500/10 border-red-500/25",
    Finished: "text-gray-500 bg-white/5 border-white/10",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-widest whitespace-nowrap ${styles[status] || "text-gray-400 bg-white/5 border-white/10"}`}
    >
      {status === "Live" && (
        <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse" />
      )}
      {status}
    </span>
  );
}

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
        Page {page} of {totalPages} · {total} predictions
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

export default function PredictionsPage() {
  const router = useRouter();
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const token = getToken();
        if (!token) {
          router.push("/login");
          return;
        }
        const res = await getUserPredictions();
        setPredictions(res.data || []);
      } catch (err) {
        setMessage(err.message || "Failed to load predictions");
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  // Always call hooks before any conditional returns
  const validPredictions = useMemo(
    () => predictions.filter((p) => p.match !== null && p.match !== undefined),
    [predictions]
  );
  
  // Sort predictions: Live first, then Not Started, then Finished (most recent first)
  const sortedPredictions = useMemo(() => {
    return [...validPredictions].sort((a, b) => {
      const statusOrder = { Live: 0, "Not Started": 1, Finished: 2 };
      const aOrder = statusOrder[a.match.status] ?? 3;
      const bOrder = statusOrder[b.match.status] ?? 3;
      
      if (aOrder !== bOrder) return aOrder - bOrder;
      
      // Within same status, sort by match date (upcoming first for active, recent first for finished)
      const aDate = new Date(a.match.matchDate);
      const bDate = new Date(b.match.matchDate);
      return a.match.status === "Finished" ? bDate - aDate : aDate - bDate;
    });
  }, [validPredictions]);

  const totalPages = Math.max(1, Math.ceil(sortedPredictions.length / PAGE_SIZE));
  
  const currentPredictions = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return sortedPredictions.slice(start, start + PAGE_SIZE);
  }, [sortedPredictions, page]);

  const finished = useMemo(
    () => validPredictions.filter((p) => p.match.status === "Finished"),
    [validPredictions]
  );
  
  const totalPoints = useMemo(
    () => finished.reduce((sum, p) => sum + (p.pointsAwarded || 0), 0),
    [finished]
  );

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-4 text-gray-400">
          <div className="h-10 w-10 rounded-full border-2 border-white/20 border-t-white/80 animate-spin" />
          <span className="text-sm tracking-wide">Loading predictions…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header — responsive layout */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[9px] sm:text-[10px] text-gray-500 uppercase tracking-widest mb-1">
            Goalytics
          </p>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
            My Predictions
          </h1>
        </div>
        {validPredictions.length > 0 && (
          <div className="grid grid-cols-3 gap-4 sm:flex sm:items-center sm:gap-6 sm:text-right">
            <div>
              <div className="text-xl sm:text-2xl font-black text-amber-300">
                {totalPoints}
              </div>
              <div className="text-[9px] sm:text-[10px] text-gray-500 uppercase tracking-widest">
                Total pts
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-white">
                {validPredictions.length}
              </div>
              <div className="text-[9px] sm:text-[10px] text-gray-500 uppercase tracking-widest">
                Predicted
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-indigo-400">
                {finished.length}
              </div>
              <div className="text-[9px] sm:text-[10px] text-gray-500 uppercase tracking-widest">
                Finished
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Error message */}
      {message && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm text-red-300">
          {message}
        </div>
      )}

      {/* Empty state */}
      {validPredictions.length === 0 ? (
        <div className="rounded-2xl border border-white/8 bg-[#111629] p-8 sm:p-16 text-center space-y-4">
          <div className="text-4xl sm:text-5xl">📊</div>
          <p className="text-base sm:text-lg font-bold text-white">
            No predictions yet
          </p>
          <p className="text-xs sm:text-sm text-gray-400">
            Head to Matches to make your first prediction
          </p>
          <button
            onClick={() => router.push("/user/matches")}
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-bold transition-colors"
          >
            Go to Matches
          </button>
        </div>
      ) : (
        <>
          {/* Desktop table header */}
          <div className="hidden md:grid grid-cols-[2fr_1.2fr_1fr_1fr_auto] gap-4 px-5 py-3 text-[10px] font-bold uppercase tracking-widest text-gray-500 bg-white/3 rounded-t-xl">
            <div>Match</div>
            <div className="text-center">Your Prediction</div>
            <div className="text-center">Points</div>
            <div className="text-center">Attempts</div>
            <div className="w-20" />
          </div>

          {/* Predictions list */}
          <div className="space-y-3 sm:space-y-4">
            {currentPredictions.map((pred) => {
              const match = pred.match;
              const matchDate = new Date(match.matchDate);
              const used = pred.predictionCount || 1;
              const remaining = Math.max(0, 3 - used);

              return (
                <div
                  key={pred._id}
                  className="rounded-2xl border border-white/6 bg-[#111629] hover:border-white/12 hover:bg-[#141a2e] transition-colors duration-150 overflow-hidden"
                >
                  <div className="grid grid-cols-1 md:grid-cols-[2fr_1.2fr_1fr_1fr_auto] gap-0 divide-y md:divide-y-0 md:divide-x divide-white/5">
                    {/* Match info */}
                    <div className="px-4 sm:px-5 py-4 flex flex-col justify-center gap-3">
                      <div className="flex flex-wrap items-center gap-2 text-[9px] sm:text-[10px] text-gray-500">
                        {match.group && (
                          <span className="font-semibold text-gray-400">
                            {match.group}
                          </span>
                        )}
                        {match.group && <span className="text-gray-600">·</span>}
                        <span>
                          {matchDate.toLocaleDateString(undefined, {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                        <span className="text-gray-600">·</span>
                        <span>
                          {matchDate.toLocaleTimeString(undefined, {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                        <div className="flex items-center gap-1.5 sm:gap-2 justify-end">
                          <span className="text-xs sm:text-sm font-semibold text-white text-right leading-tight line-clamp-1">
                            {match.homeTeam}
                          </span>
                          <div className="text-lg sm:text-xl flex-shrink-0">
                            {renderFlag(match.homeTeamFlag)}
                          </div>
                        </div>
                        <div className="flex flex-col items-center px-1">
                          <span className="text-[10px] sm:text-[11px] font-bold text-gray-600">
                            VS
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 sm:gap-2 justify-start">
                          <div className="text-lg sm:text-xl flex-shrink-0">
                            {renderFlag(match.awayTeamFlag)}
                          </div>
                          <span className="text-xs sm:text-sm font-semibold text-white text-left leading-tight line-clamp-1">
                            {match.awayTeam}
                          </span>
                        </div>
                      </div>
                      <StatusBadge status={match.status} />
                    </div>

                    {/* Prediction */}
                    <div className="px-4 sm:px-5 py-4 flex flex-col items-center justify-center gap-2">
                      <div className="text-[9px] sm:text-[10px] text-gray-500 uppercase tracking-widest md:hidden">
                        Prediction
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl sm:text-3xl font-black tabular-nums">
                          {pred.predictedHomeScore}
                        </span>
                        <span className="text-gray-600 text-lg sm:text-xl font-bold">
                          –
                        </span>
                        <span className="text-2xl sm:text-3xl font-black tabular-nums">
                          {pred.predictedAwayScore}
                        </span>
                      </div>
                      <span className="text-[10px] sm:text-[11px] font-semibold text-indigo-300 bg-indigo-600/15 border border-indigo-500/20 rounded-full px-3 py-0.5 text-center">
                        <OutcomeLabel pred={pred} match={match} />
                      </span>
                    </div>

                    {/* Points */}
                    <div className="px-4 sm:px-5 py-4 flex flex-col items-center justify-center gap-1">
                      <div className="text-[9px] sm:text-[10px] text-gray-500 uppercase tracking-widest md:hidden">
                        Points
                      </div>
                      {match.status === "Finished" ? (
                        <>
                          <span className="text-2xl sm:text-3xl font-black text-amber-300 tabular-nums">
                            {pred.pointsAwarded || 0}
                          </span>
                          <span className="text-[10px] text-gray-500">
                            pts earned
                          </span>
                        </>
                      ) : match.status === "Live" ? (
                        <>
                          <span className="text-lg sm:text-xl font-black text-gray-500">
                            —
                          </span>
                          <span className="text-[10px] text-amber-400 font-semibold">
                            Pending
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="text-lg sm:text-xl font-black text-gray-600">
                            —
                          </span>
                          <span className="text-[10px] text-sky-400 font-semibold">
                            Upcoming
                          </span>
                        </>
                      )}
                    </div>

                    {/* Attempts */}
                    <div className="px-4 sm:px-5 py-4 flex flex-col items-center justify-center gap-2">
                      <div className="text-[9px] sm:text-[10px] text-gray-500 uppercase tracking-widest md:hidden">
                        Attempts
                      </div>
                      <AttemptDots used={used} />
                      <span className="text-[11px] text-gray-400 tabular-nums text-center">
                        {used} <span className="text-gray-600">/</span> 3 used
                      </span>
                      {match.status === "Not Started" && (
                        <span className="text-[10px] text-indigo-400 font-semibold">
                          {remaining} left
                        </span>
                      )}
                    </div>

                    {/* Action button */}
                    <div className="px-4 sm:px-5 py-4 flex items-center justify-center w-full md:w-24">
                      {match.status === "Finished" ? null : match.status ===
                          "Not Started" && remaining > 0 ? (
                        <button
                          onClick={() =>
                            router.push(`/user/matches/${match._id}`)
                          }
                          className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-xs font-bold tracking-wide transition-colors whitespace-nowrap"
                        >
                          Update
                        </button>
                      ) : (
                        <button
                          onClick={() =>
                            router.push(`/user/matches/${match._id}`)
                          }
                          className="rounded-xl border border-white/8 bg-white/3 hover:bg-white/8 px-4 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-xs font-medium text-gray-400 transition-colors whitespace-nowrap"
                        >
                          View
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <PaginationBar
              page={page}
              totalPages={totalPages}
              total={sortedPredictions.length}
              onPrev={() => setPage((p) => Math.max(1, p - 1))}
              onNext={() => setPage((p) => Math.min(totalPages, p + 1))}
              onPage={(n) => setPage(n)}
            />
          )}
        </>
      )}
    </div>
  );
}
