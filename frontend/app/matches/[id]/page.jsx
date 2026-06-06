"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/components/NavBar";
import {
  fetchMatchById,
  createPrediction,
  getUserPredictions,
  updatePrediction,
} from "@/lib/api";

function renderFlag(flag) {
  if (!flag) return <span className="text-5xl">🏳️</span>;
  if (flag.startsWith("http") || flag.startsWith("//")) {
    return (
      <img
        src={flag}
        alt="flag"
        className="w-24 h-16 object-cover rounded-lg shadow-lg"
      />
    );
  }
  return <span className="text-5xl">{flag}</span>;
}

function StatusBadge({ status }) {
  const map = {
    "Not Started": {
      label: "UPCOMING",
      cls: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    },
    Live: {
      label: "LIVE",
      cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30 animate-pulse",
    },
    Finished: {
      label: "FINISHED",
      cls: "bg-white/10 text-gray-400 border-white/10",
    },
  };
  const s = map[status] || {
    label: status?.toUpperCase(),
    cls: "bg-white/10 text-gray-400 border-white/10",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold tracking-widest ${s.cls}`}
    >
      {status === "Live" && (
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 inline-block" />
      )}
      {s.label}
    </span>
  );
}

const OUTCOME_OPTIONS = [
  { key: "home", label: "1", sublabel: "Home Win" },
  { key: "draw", label: "X", sublabel: "Draw" },
  { key: "away", label: "2", sublabel: "Away Win" },
];

function OutcomeFromScore(home, away) {
  if (home > away) return "home";
  if (home === away) return "draw";
  return "away";
}

export default function MatchDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { id } = params || {};

  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [submitting, setSubmitting] = useState(false);

  const [selectedOutcome, setSelectedOutcome] = useState(null);
  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);

  const [existingPrediction, setExistingPrediction] = useState(null);
  const [remainingUpdates, setRemainingUpdates] = useState(3);
  const [editing, setEditing] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        setLoading(true);
        const data = await fetchMatchById(id);
        setMatch(data.data);
      } catch (err) {
        setMessage({
          text: err.message || "Failed to load match",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  useEffect(() => {
    if (!match) return;
    (async () => {
      try {
        const res = await getUserPredictions();
        const preds = res.data || [];
        const mine = preds.find((p) => {
          const pm = p.match && (p.match._id || p.match);
          return pm === match._id;
        });
        if (mine) {
          setExistingPrediction(mine);
          const h = mine.predictedHomeScore ?? 0;
          const a = mine.predictedAwayScore ?? 0;
          setHomeScore(h);
          setAwayScore(a);
          setSelectedOutcome(OutcomeFromScore(h, a));
          const used = mine.predictionCount || 1;
          setRemainingUpdates(Math.max(0, 3 - used));
          setEditing(false);
        } else {
          setRemainingUpdates(3);
          setEditing(true);
        }
      } catch {
        // silent
      }
    })();
  }, [match]);

  useEffect(() => {
    if (message.type !== "success" || !message.text) return;
    const timeout = setTimeout(() => {
      setMessage({ text: "", type: "" });
    }, 2500);
    return () => clearTimeout(timeout);
  }, [message]);

  const isPredictable = () => {
    if (!match) return false;
    return (
      new Date(match.matchDate) > new Date() && match.status === "Not Started"
    );
  };

  const handleOutcomeSelect = (outcome) => {
    if (!isPredictable() || (existingPrediction && !editing)) return;
    setSelectedOutcome(outcome);
    if (outcome === "home") {
      setHomeScore(1);
      setAwayScore(0);
    } else if (outcome === "draw") {
      setHomeScore(1);
      setAwayScore(1);
    } else {
      setHomeScore(0);
      setAwayScore(1);
    }
  };

  const handleScoreChange = (side, val) => {
    const n = Math.max(0, parseInt(val) || 0);
    const h = side === "home" ? n : homeScore;
    const a = side === "away" ? n : awayScore;
    if (side === "home") setHomeScore(n);
    else setAwayScore(n);
    setSelectedOutcome(OutcomeFromScore(h, a));
  };

  const submitPrediction = async (action) => {
    if (!isPredictable()) {
      setMessage({ text: "Prediction window is closed.", type: "error" });
      return;
    }
    if (action === "update" && remainingUpdates <= 0) {
      setMessage({ text: "No updates remaining.", type: "error" });
      setShowConfirm(false);
      return;
    }
    try {
      setSubmitting(true);
      setMessage({ text: "", type: "" });
      if (action === "create") {
        const res = await createPrediction({
          matchId: match._id,
          predictedHomeScore: Number(homeScore),
          predictedAwayScore: Number(awayScore),
        });
        const pred = res.data;
        setExistingPrediction(pred);
        setRemainingUpdates(Math.max(0, 3 - (pred.predictionCount || 1)));
        setEditing(false);
        setMessage({ text: "Prediction saved! Good luck.", type: "success" });
      } else {
        const predId = existingPrediction?._id || existingPrediction?.id;
        if (!predId) return;
        const res = await updatePrediction(predId, {
          predictedHomeScore: Number(homeScore),
          predictedAwayScore: Number(awayScore),
        });
        const updated = res.data;
        setExistingPrediction(updated);
        setRemainingUpdates(Math.max(0, 3 - (updated.predictionCount || 1)));
        setEditing(false);
        setMessage({
          text: "Prediction updated successfully.",
          type: "success",
        });
      }
    } catch (err) {
      setMessage({ text: err.message || "Submission failed.", type: "error" });
    } finally {
      setSubmitting(false);
      setShowConfirm(false);
    }
  };

  /* ───── Loading ───── */
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0d1a] text-white">
        <Navbar />
        <main className="max-w-5xl mx-auto px-4 py-16 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4 text-gray-400">
            <div className="h-10 w-10 rounded-full border-2 border-white/20 border-t-white/80 animate-spin" />
            <span className="text-sm tracking-wide">Loading match…</span>
          </div>
        </main>
      </div>
    );
  }

  if (!match) {
    return (
      <div className="min-h-screen bg-[#0a0d1a] text-white">
        <Navbar />
        <main className="max-w-5xl mx-auto px-4 py-16">
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-10 text-center text-red-300">
            {message.text || "Match not found."}
          </div>
        </main>
      </div>
    );
  }

  const isLocked = !isPredictable();
  const canEdit = isPredictable() && !existingPrediction;
  const canUpdate =
    isPredictable() && existingPrediction && remainingUpdates > 0;

  return (
    <div className="min-h-screen bg-[#0a0d1a] text-white font-sans">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 py-10 space-y-6">
        {/* ── HERO MATCH CARD ── */}
        <section className="relative overflow-hidden rounded-3xl border border-white/8 bg-gradient-to-br from-[#111629] via-[#0e1220] to-[#090c18]">
          {/* ambient glow */}
          <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-64 w-96 rounded-full bg-indigo-600/10 blur-3xl" />

          {/* top meta row */}
          <div className="relative flex items-center justify-between px-8 pt-7 pb-0">
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <span className="font-semibold text-gray-300">
                {match.group || "World Cup 2026"}
              </span>
              {match.venue && (
                <>
                  <span className="text-gray-600">·</span>
                  <span>
                    {match.venue}
                    {match.city ? `, ${match.city}` : ""}
                  </span>
                </>
              )}
            </div>
            <StatusBadge status={match.status} />
          </div>

          {/* teams + score area */}
          <div className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-10 py-10">
            {/* Home */}
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white/5 ring-1 ring-white/8 shadow-xl">
                {renderFlag(match.homeTeamFlag)}
              </div>
              <span className="text-xl font-bold tracking-tight">
                {match.homeTeam}
              </span>
              <span className="text-xs text-gray-500 font-medium">HOME</span>
            </div>

            {/* centre */}
            <div className="flex flex-col items-center gap-3 min-w-[130px]">
              {match.status === "Finished" || match.homeScore != null ? (
                <div className="flex items-center gap-2 text-5xl font-black tabular-nums">
                  <span>{match.homeScore ?? "-"}</span>
                  <span className="text-gray-600 text-3xl">:</span>
                  <span>{match.awayScore ?? "-"}</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-1">
                  <span className="text-3xl font-bold text-gray-300">VS</span>
                </div>
              )}
              <div className="text-xs text-gray-400 text-center leading-relaxed">
                {new Date(match.matchDate).toLocaleDateString(undefined, {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}
                <br />
                <span className="font-semibold text-gray-300">
                  {new Date(match.matchDate).toLocaleTimeString(undefined, {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>

            {/* Away */}
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white/5 ring-1 ring-white/8 shadow-xl">
                {renderFlag(match.awayTeamFlag)}
              </div>
              <span className="text-xl font-bold tracking-tight">
                {match.awayTeam}
              </span>
              <span className="text-xs text-gray-500 font-medium">AWAY</span>
            </div>
          </div>
        </section>

        {/* ── PREDICTION SECTION ── */}
        <section className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
          {/* Left: Your Prediction Summary OR Edit Form */}
          <div className="rounded-2xl border border-white/8 bg-[#111629] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold tracking-wide text-white">
                {existingPrediction && !editing
                  ? "Your Prediction"
                  : "Make Your Prediction"}
              </h2>
              {existingPrediction && !editing && (
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 inline-block" />
                  Submitted
                </div>
              )}
            </div>

            {/* ─── VIEW MODE: show locked prediction ─── */}
            {existingPrediction && !editing ? (
              <div className="space-y-4">
                {/* Outcome pill */}
                <div className="flex items-center gap-3">
                  <div className="text-xs text-gray-500 uppercase tracking-widest w-28">
                    Outcome
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-indigo-600/15 border border-indigo-500/30 px-4 py-2.5 text-sm font-bold text-indigo-300">
                    {selectedOutcome === "home" && `${match.homeTeam} Win`}
                    {selectedOutcome === "draw" && "Draw"}
                    {selectedOutcome === "away" && `${match.awayTeam} Win`}
                  </div>
                </div>

                {/* Exact score */}
                <div className="flex items-center gap-3">
                  <div className="text-xs text-gray-500 uppercase tracking-widest w-28">
                    Exact Score
                  </div>
                  <div className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/8 px-5 py-3">
                    <span className="text-2xl font-black tabular-nums">
                      {existingPrediction.predictedHomeScore ?? 0}
                    </span>
                    <span className="text-gray-500 text-lg">–</span>
                    <span className="text-2xl font-black tabular-nums">
                      {existingPrediction.predictedAwayScore ?? 0}
                    </span>
                  </div>
                </div>

                {/* Points info */}
                <div className="rounded-xl bg-white/3 border border-white/5 p-4 flex gap-6 text-xs text-gray-400 mt-2">
                  <div>
                    <div className="text-white font-semibold text-base mb-0.5">
                      2 pts
                    </div>
                    Correct Outcome
                  </div>
                  <div className="w-px bg-white/8" />
                  <div>
                    <div className="text-amber-300 font-semibold text-base mb-0.5">
                      10 pts
                    </div>
                    Exact Score
                  </div>
                </div>
              </div>
            ) : (
              /* ─── EDIT / CREATE MODE ─── */
              <div className="space-y-6">
                {/* Outcome selector */}
                <div>
                  <div className="text-xs text-gray-500 uppercase tracking-widest mb-3">
                    Match Outcome
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {OUTCOME_OPTIONS.map(({ key, label, sublabel }) => {
                      const active = selectedOutcome === key;
                      return (
                        <button
                          key={key}
                          onClick={() => handleOutcomeSelect(key)}
                          disabled={isLocked || submitting}
                          className={`
                            group relative flex flex-col items-center gap-1.5 rounded-xl border px-3 py-4
                            transition-all duration-150 select-none
                            ${
                              active
                                ? "border-indigo-400/70 bg-indigo-600/20 shadow-[0_0_20px_rgba(99,102,241,0.15)]"
                                : "border-white/8 bg-white/3 hover:border-white/20 hover:bg-white/6"
                            }
                            disabled:opacity-40 disabled:cursor-not-allowed
                          `}
                        >
                          <span
                            className={`text-2xl font-black tabular-nums transition-colors ${active ? "text-indigo-300" : "text-gray-300"}`}
                          >
                            {label}
                          </span>
                          <span
                            className={`text-[11px] font-medium transition-colors ${active ? "text-indigo-400" : "text-gray-500"}`}
                          >
                            {sublabel}
                          </span>
                          {active && (
                            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-indigo-400 shadow-[0_0_6px_rgba(99,102,241,0.8)]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Score inputs */}
                <div>
                  <div className="text-xs text-gray-500 uppercase tracking-widest mb-3">
                    Exact Score Prediction
                  </div>
                  <div className="flex items-center gap-4 rounded-xl bg-white/3 border border-white/8 p-5">
                    {/* Home score */}
                    <div className="flex-1 flex flex-col items-center gap-2">
                      <span className="text-xs text-gray-400 font-medium">
                        {match.homeTeam}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            handleScoreChange("home", homeScore - 1)
                          }
                          disabled={homeScore <= 0 || isLocked || submitting}
                          className="h-8 w-8 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 disabled:opacity-30 font-bold text-lg leading-none transition-colors"
                        >
                          −
                        </button>
                        <span className="w-10 text-center text-3xl font-black tabular-nums">
                          {homeScore}
                        </span>
                        <button
                          onClick={() =>
                            handleScoreChange("home", homeScore + 1)
                          }
                          disabled={isLocked || submitting}
                          className="h-8 w-8 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 disabled:opacity-30 font-bold text-lg leading-none transition-colors"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="text-2xl font-black text-gray-600">–</div>

                    {/* Away score */}
                    <div className="flex-1 flex flex-col items-center gap-2">
                      <span className="text-xs text-gray-400 font-medium">
                        {match.awayTeam}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            handleScoreChange("away", awayScore - 1)
                          }
                          disabled={awayScore <= 0 || isLocked || submitting}
                          className="h-8 w-8 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 disabled:opacity-30 font-bold text-lg leading-none transition-colors"
                        >
                          −
                        </button>
                        <span className="w-10 text-center text-3xl font-black tabular-nums">
                          {awayScore}
                        </span>
                        <button
                          onClick={() =>
                            handleScoreChange("away", awayScore + 1)
                          }
                          disabled={isLocked || submitting}
                          className="h-8 w-8 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 disabled:opacity-30 font-bold text-lg leading-none transition-colors"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex gap-3 pt-1">
                  {editing && existingPrediction && (
                    <button
                      onClick={() => {
                        setEditing(false);
                        setMessage({ text: "", type: "" });
                      }}
                      className="flex-1 rounded-xl border border-white/10 bg-white/3 px-4 py-3 text-sm font-semibold text-gray-300 hover:bg-white/8 transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    disabled={
                      isLocked || submitting || selectedOutcome === null
                    }
                    onClick={() => {
                      setConfirmAction(
                        existingPrediction ? "update" : "create",
                      );
                      setShowConfirm(true);
                    }}
                    className={`
                      flex-1 rounded-xl px-4 py-3 text-sm font-bold tracking-wide transition-all duration-150
                      disabled:opacity-40 disabled:cursor-not-allowed
                      ${
                        existingPrediction
                          ? "bg-amber-500 hover:bg-amber-400 text-black shadow-[0_4px_24px_rgba(245,158,11,0.25)]"
                          : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_4px_24px_rgba(99,102,241,0.3)]"
                      }
                    `}
                  >
                    {submitting
                      ? "Saving…"
                      : existingPrediction
                        ? "Save Update"
                        : "Save Prediction"}
                  </button>
                </div>
              </div>
            )}

            {/* Message */}
            {message.text && (
              <div
                className={`rounded-xl px-4 py-3 text-sm font-medium ${
                  message.type === "error"
                    ? "bg-red-500/10 border border-red-500/20 text-red-300"
                    : "bg-emerald-500/10 border border-emerald-500/20 text-emerald-300"
                }`}
              >
                {message.text}
              </div>
            )}
          </div>

          {/* Right panel: prediction meta + update tracker */}
          <div className="space-y-4">
            {/* Scoring info card */}
            <div className="rounded-2xl border border-white/8 bg-[#111629] p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Scoring Rules
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">Correct Outcome</span>
                  <span className="text-sm font-bold text-white bg-white/8 rounded-lg px-3 py-1">
                    2 pts
                  </span>
                </div>
                <div className="h-px bg-white/5" />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">Exact Score</span>
                  <span className="text-sm font-bold text-amber-300 bg-amber-500/10 rounded-lg px-3 py-1">
                    10 pts
                  </span>
                </div>
              </div>
            </div>

            {/* Update tracker */}
            <div className="rounded-2xl border border-white/8 bg-[#111629] p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Prediction Attempts
              </h3>

              <div className="space-y-2.5">
                {[0, 1, 2].map((i) => {
                  const used = 3 - remainingUpdates;
                  const isUsed = i < used;
                  const isCurrent =
                    i === used - 1 && existingPrediction && !editing;
                  return (
                    <div
                      key={i}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${
                        isCurrent
                          ? "border-indigo-500/40 bg-indigo-600/10"
                          : isUsed
                            ? "border-white/5 bg-white/3"
                            : "border-white/5 bg-transparent"
                      }`}
                    >
                      <div
                        className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                          isCurrent
                            ? "bg-indigo-500 text-white"
                            : isUsed
                              ? "bg-white/15 text-gray-400"
                              : "bg-white/5 border border-dashed border-white/15 text-gray-600"
                        }`}
                      >
                        {isUsed ? "✓" : i + 1}
                      </div>
                      <span
                        className={`text-sm ${isCurrent ? "text-indigo-300 font-semibold" : isUsed ? "text-gray-400" : "text-gray-600"}`}
                      >
                        {i === 0 ? "Initial prediction" : `Update ${i}`}
                      </span>
                      {isCurrent && (
                        <span className="ml-auto text-[10px] text-indigo-400 font-bold tracking-wide">
                          ACTIVE
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Update CTA */}
              {existingPrediction && !editing && (
                <button
                  disabled={!canUpdate}
                  onClick={() => setEditing(true)}
                  className={`w-full rounded-xl px-4 py-3 text-sm font-bold tracking-wide transition-all duration-150 ${
                    canUpdate
                      ? "bg-white/8 border border-white/15 text-white hover:bg-white/12"
                      : "bg-white/3 border border-white/5 text-gray-600 cursor-not-allowed"
                  }`}
                >
                  {remainingUpdates > 0
                    ? `Update Prediction · ${remainingUpdates} left`
                    : "No updates remaining"}
                </button>
              )}
            </div>

            {/* Back */}
            <button
              onClick={() => router.push("/matches")}
              className="w-full rounded-xl border border-white/8 bg-white/3 px-4 py-3 text-sm font-medium text-gray-400 hover:text-white hover:bg-white/6 transition-colors flex items-center justify-center gap-2"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Back to Matches
            </button>
          </div>
        </section>
      </main>

      {/* ── CONFIRMATION MODAL ── */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
          <div className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-[#111629] p-7 shadow-2xl">
            <div className="mb-6">
              <div className="text-xs text-gray-500 uppercase tracking-widest mb-1">
                {confirmAction === "create"
                  ? "Submit Prediction"
                  : "Update Prediction"}
              </div>
              <h2 className="text-xl font-bold">Confirm your pick</h2>
            </div>

            <div className="space-y-3 mb-6">
              {/* Outcome */}
              <div className="rounded-xl bg-white/4 border border-white/6 p-4 flex items-center justify-between">
                <span className="text-xs text-gray-500 uppercase tracking-wider">
                  Outcome
                </span>
                <span className="text-sm font-bold text-white">
                  {selectedOutcome === "home" && `${match.homeTeam} Win`}
                  {selectedOutcome === "draw" && "Draw"}
                  {selectedOutcome === "away" && `${match.awayTeam} Win`}
                </span>
              </div>

              {/* Score */}
              <div className="rounded-xl bg-white/4 border border-white/6 p-4 flex items-center justify-between">
                <span className="text-xs text-gray-500 uppercase tracking-wider">
                  Score
                </span>
                <span className="text-xl font-black tabular-nums">
                  {homeScore} – {awayScore}
                </span>
              </div>

              {/* Updates left */}
              {confirmAction === "update" && (
                <div className="rounded-xl bg-amber-500/8 border border-amber-500/20 p-4 flex items-center justify-between">
                  <span className="text-xs text-gray-400 uppercase tracking-wider">
                    Updates after this
                  </span>
                  <span className="text-sm font-bold text-amber-300">
                    {remainingUpdates - 1} remaining
                  </span>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 rounded-xl border border-white/10 bg-white/3 px-4 py-3 text-sm font-semibold text-gray-300 hover:bg-white/8 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => submitPrediction(confirmAction)}
                disabled={submitting}
                className={`flex-1 rounded-xl px-4 py-3 text-sm font-bold transition-all disabled:opacity-40 ${
                  confirmAction === "update"
                    ? "bg-amber-500 hover:bg-amber-400 text-black"
                    : "bg-indigo-600 hover:bg-indigo-500 text-white"
                }`}
              >
                {submitting ? "Saving…" : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
