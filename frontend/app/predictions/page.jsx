"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/NavBar";
import { getUserPredictions, getToken } from "@/lib/api";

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
          className={`h-2 w-2 rounded-full ${
            i < used ? "bg-indigo-400" : "bg-white/10"
          }`}
        />
      ))}
    </div>
  );
}

export default function PredictionsPage() {
  const router = useRouter();
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0d1a] text-white">
        <Navbar />
        <main className="max-w-5xl mx-auto px-4 py-16 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4 text-gray-400">
            <div className="h-10 w-10 rounded-full border-2 border-white/20 border-t-white/80 animate-spin" />
            <span className="text-sm tracking-wide">Loading predictions…</span>
          </div>
        </main>
      </div>
    );
  }

  const evaluated = predictions.filter((p) => p.isEvaluated);
  const totalPoints = evaluated.reduce(
    (sum, p) => sum + (p.pointsAwarded || 0),
    0,
  );

  return (
    <div className="min-h-screen bg-[#0a0d1a] text-white font-sans">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 py-10 space-y-6">
        {/* ── PAGE HEADER ── */}
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">
              Goalytics
            </p>
            <h1 className="text-3xl font-black tracking-tight">
              My Predictions
            </h1>
          </div>
          {predictions.length > 0 && (
            <div className="flex items-center gap-6 text-right">
              <div>
                <div className="text-2xl font-black text-amber-300">
                  {totalPoints}
                </div>
                <div className="text-[10px] text-gray-500 uppercase tracking-widest">
                  Total pts
                </div>
              </div>
              <div>
                <div className="text-2xl font-black text-white">
                  {predictions.length}
                </div>
                <div className="text-[10px] text-gray-500 uppercase tracking-widest">
                  Predicted
                </div>
              </div>
              <div>
                <div className="text-2xl font-black text-indigo-400">
                  {evaluated.length}
                </div>
                <div className="text-[10px] text-gray-500 uppercase tracking-widest">
                  Evaluated
                </div>
              </div>
            </div>
          )}
        </div>

        {message && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-5 py-4 text-sm text-red-300">
            {message}
          </div>
        )}

        {/* ── EMPTY STATE ── */}
        {predictions.length === 0 ? (
          <div className="rounded-2xl border border-white/8 bg-[#111629] p-16 text-center space-y-4">
            <div className="text-5xl">📊</div>
            <p className="text-lg font-bold text-white">No predictions yet</p>
            <p className="text-sm text-gray-400">
              Head to Matches to make your first prediction
            </p>
            <button
              onClick={() => router.push("/matches")}
              className="mt-2 inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-6 py-2.5 text-sm font-bold transition-colors"
            >
              Go to Matches
            </button>
          </div>
        ) : (
          <>
            {/* ── TABLE HEADER ── */}
            <div className="hidden md:grid grid-cols-[2fr_1.2fr_1fr_1fr_auto] gap-4 px-5 text-[10px] font-bold uppercase tracking-widest text-gray-500">
              <div>Match</div>
              <div className="text-center">Your Prediction</div>
              <div className="text-center">Points</div>
              <div className="text-center">Attempts</div>
              <div className="w-20" />
            </div>

            {/* ── ROWS ── */}
            <div className="space-y-2">
              {predictions.map((pred) => {
                const match = pred.match;
                const matchDate = new Date(match.matchDate);
                const now = new Date();
                const matchStarted = matchDate <= now;
                const used = pred.predictionCount || 1;
                const remaining = Math.max(0, 3 - used);

                return (
                  <div
                    key={pred._id}
                    className="rounded-2xl border border-white/6 bg-[#111629] hover:border-white/12 hover:bg-[#141a2e] transition-colors duration-150"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-[2fr_1.2fr_1fr_1fr_auto] gap-0 divide-y md:divide-y-0 md:divide-x divide-white/5">
                      {/* ── COL 1: MATCH ── */}
                      <div className="px-5 py-4 flex flex-col justify-center gap-3">
                        {/* Group / date row */}
                        <div className="flex items-center gap-2 text-[10px] text-gray-500">
                          {match.group && (
                            <span className="font-semibold text-gray-400">
                              {match.group}
                            </span>
                          )}
                          <span className="text-gray-600">·</span>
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

                        {/* Teams row — strictly balanced 3-column grid */}
                        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                          {/* Home team */}
                          <div className="flex items-center gap-2 justify-end">
                            <span className="text-sm font-semibold text-white text-right leading-tight">
                              {match.homeTeam}
                            </span>
                            {renderFlag(match.homeTeamFlag)}
                          </div>

                          {/* VS divider */}
                          <div className="flex flex-col items-center px-1">
                            <span className="text-[11px] font-bold text-gray-600">
                              VS
                            </span>
                          </div>

                          {/* Away team */}
                          <div className="flex items-center gap-2 justify-start">
                            {renderFlag(match.awayTeamFlag)}
                            <span className="text-sm font-semibold text-white text-left leading-tight">
                              {match.awayTeam}
                            </span>
                          </div>
                        </div>

                        {/* Status badge */}
                        <div>
                          {match.status === "Live" ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                              LIVE
                            </span>
                          ) : matchStarted ? (
                            <span className="text-[10px] text-gray-500 font-medium">
                              FINISHED
                            </span>
                          ) : (
                            <span className="text-[10px] text-sky-400 font-medium">
                              UPCOMING
                            </span>
                          )}
                        </div>
                      </div>

                      {/* ── COL 2: PREDICTION ── */}
                      <div className="px-5 py-4 flex flex-col items-center justify-center gap-2">
                        <div className="text-[10px] text-gray-500 uppercase tracking-widest md:hidden">
                          Your Prediction
                        </div>
                        {/* Score */}
                        <div className="flex items-center gap-2">
                          <span className="text-2xl font-black tabular-nums">
                            {pred.predictedHomeScore}
                          </span>
                          <span className="text-gray-600 text-lg font-bold">
                            –
                          </span>
                          <span className="text-2xl font-black tabular-nums">
                            {pred.predictedAwayScore}
                          </span>
                        </div>
                        {/* Outcome label */}
                        <span className="text-[11px] font-semibold text-indigo-300 bg-indigo-600/15 border border-indigo-500/20 rounded-full px-3 py-0.5 text-center">
                          <OutcomeLabel pred={pred} match={match} />
                        </span>
                      </div>

                      {/* ── COL 3: POINTS ── */}
                      <div className="px-5 py-4 flex flex-col items-center justify-center gap-1">
                        <div className="text-[10px] text-gray-500 uppercase tracking-widest md:hidden">
                          Points
                        </div>
                        {pred.isEvaluated ? (
                          <>
                            <span className="text-3xl font-black text-amber-300 tabular-nums">
                              {pred.pointsAwarded || 0}
                            </span>
                            <span className="text-[10px] text-gray-500">
                              pts earned
                            </span>
                          </>
                        ) : matchStarted ? (
                          <>
                            <span className="text-xl font-black text-gray-500">
                              —
                            </span>
                            <span className="text-[10px] text-amber-400 font-semibold">
                              Pending
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="text-xl font-black text-gray-600">
                              —
                            </span>
                            <span className="text-[10px] text-sky-400 font-semibold">
                              Upcoming
                            </span>
                          </>
                        )}
                      </div>

                      {/* ── COL 4: ATTEMPTS ── */}
                      <div className="px-5 py-4 flex flex-col items-center justify-center gap-2">
                        <div className="text-[10px] text-gray-500 uppercase tracking-widest md:hidden">
                          Attempts
                        </div>
                        <AttemptDots used={used} />
                        <span className="text-[11px] text-gray-400 tabular-nums">
                          {used} <span className="text-gray-600">/</span> 3 used
                        </span>
                        {remaining > 0 && (
                          <span className="text-[10px] text-indigo-400 font-semibold">
                            {remaining} left
                          </span>
                        )}
                      </div>

                      {/* ── COL 5: ACTION ── */}
                      <div className="px-4 py-4 flex items-center justify-center w-full md:w-20">
                        {!matchStarted && remaining > 0 ? (
                          <button
                            onClick={() => router.push(`/matches/${match._id}`)}
                            className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-bold tracking-wide transition-colors whitespace-nowrap"
                          >
                            Update
                          </button>
                        ) : (
                          <button
                            onClick={() => router.push(`/matches/${match._id}`)}
                            className="rounded-xl border border-white/8 bg-white/3 hover:bg-white/8 px-4 py-2 text-xs font-medium text-gray-400 transition-colors whitespace-nowrap"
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
          </>
        )}
      </main>
    </div>
  );
}
