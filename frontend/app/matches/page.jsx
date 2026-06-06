"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Navbar from "@/components/NavBar";
import { fetchMatches, getToken, getUser, createPrediction } from "@/lib/api";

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

function formatDate(dateString) {
  return new Date(dateString).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function renderFlag(flag) {
  if (!flag) return "🏳️";
  if (flag.startsWith("http") || flag.startsWith("//")) {
    return (
      <img src={flag} alt="flag" className="w-6 h-4 object-cover rounded-sm" />
    );
  }
  return <span className="text-lg">{flag}</span>;
}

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

    const loadMatches = async () => {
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
    };

    loadMatches();
  }, [router]);

  const filteredMatches = useMemo(() => {
    if (selectedStage === "All Stages") {
      return matches;
    }
    return matches.filter((match) => match.stage === selectedStage);
  }, [matches, selectedStage]);

  const totalPages = Math.max(1, Math.ceil(filteredMatches.length / PAGE_SIZE));

  const currentMatches = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredMatches.slice(start, start + PAGE_SIZE);
  }, [filteredMatches, page]);

  function MatchCard({ match, isOpen, onToggle }) {
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");

    const isPredictable = () => {
      const now = new Date();
      return new Date(match.matchDate) > now && match.status === "Not Started";
    };

    const handleOutcomePredict = async (outcome) => {
      if (!isPredictable()) {
        setMessage("Prediction window closed");
        return;
      }

      let h = 1,
        a = 0;
      if (outcome === "draw") {
        h = 1;
        a = 1;
      } else if (outcome === "away") {
        h = 0;
        a = 1;
      }

      try {
        setSubmitting(true);
        setMessage("");
        await createPrediction({
          matchId: match._id,
          predictedHomeScore: h,
          predictedAwayScore: a,
        });
        setMessage("Prediction submitted — good luck!");
      } catch (err) {
        setMessage(err.message || "Failed to submit");
      } finally {
        setSubmitting(false);
      }
    };

    const handleExactPredict = async (hScore, aScore) => {
      if (!isPredictable()) {
        setMessage("Prediction window closed");
        return;
      }

      if (hScore < 0 || aScore < 0) {
        setMessage("Scores must be 0 or greater");
        return;
      }

      try {
        setSubmitting(true);
        setMessage("");
        await createPrediction({
          matchId: match._id,
          predictedHomeScore: Number(hScore),
          predictedAwayScore: Number(aScore),
        });
        setMessage("Exact score prediction saved — fingers crossed!");
      } catch (err) {
        setMessage(err.message || "Failed to submit");
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="rounded-2xl border border-white/10 bg-white/3 p-5">
        <div className="grid grid-cols-3 items-center gap-4">
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-white/5">
              {renderFlag(match.homeTeamFlag)}
            </div>
            <div className="text-lg font-semibold">{match.homeTeam}</div>
          </div>

          <div className="text-center">
            <div className="text-gray-300 mb-2">vs</div>
            <div className="text-sm text-gray-300">
              {formatDate(match.matchDate)}
            </div>
            <div className="text-xs uppercase tracking-[0.2em] text-gray-400 mt-2">
              {match.stage || "Unknown Stage"}
            </div>
            <div className="mt-3">
              <button
                onClick={() => router.push(`/matches/${match._id}`)}
                className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-medium hover:bg-indigo-700"
              >
                View details & predict
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-white/5">
              {renderFlag(match.awayTeamFlag)}
            </div>
            <div className="text-lg font-semibold">{match.awayTeam}</div>
          </div>
        </div>

        {isOpen && (
          <div className="mt-4 border-t border-white/10 pt-4">
            <p className="text-gray-200">
              {`${match.homeTeam} will host ${match.awayTeam} in ${match.group || "the competition"} at ${match.venue}, ${match.city} on ${new Date(match.matchDate).toLocaleString()}. Status: ${match.status}.`}
            </p>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-white/5 bg-white/5 p-4">
                <div className="text-sm text-gray-300 mb-2">
                  Quick predict (pick outcome)
                </div>
                <div className="flex items-center gap-2">
                  <button
                    disabled={!isPredictable() || submitting}
                    onClick={() => handleOutcomePredict("home")}
                    className="flex-1 rounded-lg border border-white/10 bg-white/3 px-3 py-2 text-sm hover:bg-white/6 disabled:opacity-40"
                  >
                    W1
                  </button>
                  <button
                    disabled={!isPredictable() || submitting}
                    onClick={() => handleOutcomePredict("draw")}
                    className="flex-1 rounded-lg border border-white/10 bg-white/3 px-3 py-2 text-sm hover:bg-white/6 disabled:opacity-40"
                  >
                    Draw
                  </button>
                  <button
                    disabled={!isPredictable() || submitting}
                    onClick={() => handleOutcomePredict("away")}
                    className="flex-1 rounded-lg border border-white/10 bg-white/3 px-3 py-2 text-sm hover:bg-white/6 disabled:opacity-40"
                  >
                    W2
                  </button>
                </div>
                <div className="mt-2 text-xs text-gray-400">
                  Outcome gives 2 points; exact score gives 10 points.
                </div>
              </div>

              <div className="rounded-xl border border-white/5 bg-white/5 p-4">
                <div className="text-sm text-gray-300 mb-2">Exact score</div>
                <ExactScoreForm
                  onSubmit={handleExactPredict}
                  disabled={!isPredictable() || submitting}
                />
              </div>
            </div>

            {message && (
              <div className="mt-3 text-sm text-green-300">{message}</div>
            )}
          </div>
        )}
      </div>
    );
  }

  function ExactScoreForm({ onSubmit, disabled }) {
    const [h, setH] = useState(0);
    const [a, setA] = useState(0);

    return (
      <div className="flex items-center gap-2">
        <input
          type="number"
          min="0"
          value={h}
          onChange={(e) => setH(e.target.value)}
          className="w-20 rounded-md bg-white/3 px-3 py-2 text-black"
        />
        <span className="text-gray-300">-</span>
        <input
          type="number"
          min="0"
          value={a}
          onChange={(e) => setA(e.target.value)}
          className="w-20 rounded-md bg-white/3 px-3 py-2 text-black"
        />
        <button
          disabled={disabled}
          onClick={() => onSubmit(h, a)}
          className="ml-auto rounded-full bg-rose-500 px-4 py-2 text-sm font-medium hover:bg-rose-600 disabled:opacity-40"
        >
          Predict
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050816] text-white">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-10">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <p className="text-sm uppercase tracking-[0.35em] text-green-400">
            Matchday
          </p>
          <h1 className="mt-3 text-4xl md:text-5xl font-bold">
            All matches in date order
          </h1>
          <p className="mt-4 text-gray-400 max-w-2xl">
            Browse every fixture with team flags, venues, and status in an easy
            paginated listing.
          </p>
        </motion.section>

        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-end">
          <div className="flex items-center gap-3 md:ml-auto">
            <label className="text-sm text-gray-300">Stage</label>
            <select
              value={selectedStage}
              onChange={(e) => {
                setSelectedStage(e.target.value);
                setPage(1);
              }}
              className="rounded-full bg-white/5 px-4 py-2 text-sm text-white border border-white/10 focus:outline-none focus:ring-2 focus:ring-green-400"
            >
              {STAGE_OPTIONS.map((stage) => (
                <option
                  key={stage}
                  value={stage}
                  className="bg-[#050816] text-white"
                >
                  {stage}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-12 text-center text-gray-300">
            Loading matches...
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-8 text-center text-red-300">
            {error}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4">
              {currentMatches.map((match) => (
                <MatchWrapper key={match._id} match={match} />
              ))}
            </div>

            <div className="flex flex-col gap-3 items-center justify-between rounded-3xl border border-white/10 bg-white/5 px-5 py-4 md:flex-row">
              <p className="text-sm text-gray-400">
                Showing {currentMatches.length} of {filteredMatches.length}{" "}
                matches
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  disabled={page === 1}
                  className="rounded-full border border-white/10 px-4 py-2 text-sm transition disabled:cursor-not-allowed disabled:opacity-40 hover:bg-white/10"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-300">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={page === totalPages}
                  className="rounded-full border border-white/10 px-4 py-2 text-sm transition disabled:cursor-not-allowed disabled:opacity-40 hover:bg-white/10"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );

  // MatchWrapper keeps open state at page level
  function MatchWrapper({ match }) {
    const [openId, setOpenId] = useState(null);
    const isOpen = openId === match._id;

    return (
      <div>
        <MatchCard
          match={match}
          isOpen={isOpen}
          onToggle={(id) => setOpenId((prev) => (prev === id ? null : id))}
        />
      </div>
    );
  }
}
