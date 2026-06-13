/*
 * User Matches Page — Goalytics Enhanced
 * Tactical dark aesthetic: warm blacks, gold accents, data-first layout
 */

"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Calendar, Clock, MapPin } from "lucide-react";
import { fetchMatches, getToken, getUser } from "@/lib/api";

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

function renderFlag(flag, size = "md") {
  const cls = size === "sm" ? "w-9 h-7 object-cover rounded" : "w-12 h-9 object-cover rounded";
  const emojiCls = size === "sm" ? "text-2xl" : "text-3xl";
  if (!flag) return <span className={emojiCls}>🏳️</span>;
  if (flag.startsWith("http") || flag.startsWith("//"))
    return <img src={flag} alt="flag" className={cls} />;
  return <span className={emojiCls}>{flag}</span>;
}

function MatchCard({ match, onClick }) {
  const isPredictable = new Date(match.matchDate) > new Date() && match.status === "Not Started";
  const isFinished = match.status === "Finished";
  const isLive = match.status === "Live";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      style={{
        background: "linear-gradient(135deg, rgba(20,18,6,0.85) 0%, rgba(12,11,6,0.85) 100%)",
        border: "1px solid rgba(201,168,76,0.12)",
        borderRadius: 16,
        overflow: "hidden",
        cursor: "pointer",
        transition: "all 0.2s",
      }}
      onClick={onClick}
      className="hover:border-[rgba(201,168,76,0.28)]"
    >
      {/* Header with meta */}
      <div
        style={{
          borderBottom: "1px solid rgba(201,168,76,0.08)",
          padding: "16px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          {match.group && (
            <span
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: "0.12em",
                color: "var(--g-gold-dim)",
                background: "rgba(201,168,76,0.1)",
                padding: "3px 8px",
                borderRadius: 4,
              }}
            >
              {match.group}
            </span>
          )}
          {match.venue && (
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <MapPin size={11} style={{ color: "var(--g-muted)" }} />
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 11,
                  color: "var(--g-text)",
                }}
              >
                {match.venue}
              </span>
            </div>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Clock size={11} style={{ color: "var(--g-muted)" }} />
          <span
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 11,
              color: "var(--g-text)",
            }}
          >
            {formatDate(match.matchDate)}
          </span>
        </div>
      </div>

      {/* Teams */}
      <div style={{ padding: "24px 20px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr auto 1fr",
            alignItems: "center",
            gap: 16,
          }}
        >
          {/* Home */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <div
              style={{
                background: "rgba(201,168,76,0.06)",
                border: "1px solid rgba(201,168,76,0.15)",
                borderRadius: 10,
                width: 64,
                height: 52,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {renderFlag(match.homeTeamFlag, "sm")}
            </div>
            <span
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 13,
                fontWeight: 600,
                color: "var(--g-cream)",
                textAlign: "center",
                lineHeight: 1.2,
              }}
            >
              {match.homeTeam}
            </span>
            {isFinished && (
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 28,
                  color: "var(--g-gold)",
                }}
              >
                {match.homeScore}
              </span>
            )}
          </div>

          {/* VS / Status */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            {isLive ? (
              <>
                <span
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: "0.12em",
                    color: "#fff",
                    background: "rgba(139,32,32,0.85)",
                    border: "1px solid rgba(192,57,43,0.5)",
                    padding: "3px 9px",
                    borderRadius: 4,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: "#fff",
                      animation: "pulse-dot 1.1s ease-in-out infinite",
                    }}
                  />
                  LIVE
                </span>
                {match.homeScore !== null && (
                  <span style={{ fontFamily: "var(--font-display)", fontSize: 24, color: "var(--g-cream)" }}>
                    {match.homeScore} – {match.awayScore}
                  </span>
                )}
              </>
            ) : isFinished ? (
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 9,
                  fontWeight: 700,
                  letterSpacing: "0.18em",
                  color: "var(--g-muted)",
                  textTransform: "uppercase",
                }}
              >
                Finished
              </span>
            ) : (
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 22,
                  color: "rgba(201,168,76,0.25)",
                  letterSpacing: "0.05em",
                }}
              >
                VS
              </span>
            )}
          </div>

          {/* Away */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <div
              style={{
                background: "rgba(201,168,76,0.06)",
                border: "1px solid rgba(201,168,76,0.15)",
                borderRadius: 10,
                width: 64,
                height: 52,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {renderFlag(match.awayTeamFlag, "sm")}
            </div>
            <span
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 13,
                fontWeight: 600,
                color: "var(--g-cream)",
                textAlign: "center",
                lineHeight: 1.2,
              }}
            >
              {match.awayTeam}
            </span>
            {isFinished && (
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 28,
                  color: "var(--g-gold)",
                }}
              >
                {match.awayScore}
              </span>
            )}
          </div>
        </div>

        {/* CTA */}
        {!isFinished && (
          <button
            style={{
              marginTop: 20,
              width: "100%",
              fontFamily: "var(--font-display)",
              fontSize: 13,
              letterSpacing: "0.1em",
              background: isPredictable ? "var(--g-gold)" : "rgba(201,168,76,0.15)",
              color: isPredictable ? "var(--g-black)" : "var(--g-gold)",
              border: isPredictable ? "none" : "1px solid rgba(201,168,76,0.3)",
              borderRadius: 8,
              padding: "12px 16px",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            className="font-bold hover:brightness-110"
          >
            {isPredictable ? "MAKE PREDICTION →" : "VIEW MATCH"}
          </button>
        )}
      </div>
    </motion.div>
  );
}

function Divider({ label }) {
  return (
    <div className="flex items-center gap-4 py-1">
      <div style={{ flex: 1, height: 1, background: "rgba(201,168,76,0.1)" }} />
      {label && (
        <span
          style={{
            fontFamily: "var(--font-body)",
            fontSize: 9,
            fontWeight: 700,
            letterSpacing: "0.2em",
            color: "var(--g-muted)",
            textTransform: "uppercase",
          }}
        >
          {label}
        </span>
      )}
      <div style={{ flex: 1, height: 1, background: "rgba(201,168,76,0.1)" }} />
    </div>
  );
}

export default function MatchesPage() {
  const router = useRouter();
  const [matches, setMatches] = useState([]);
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
          (a, b) => new Date(a.matchDate) - new Date(b.matchDate)
        );
        setMatches(sorted);
      } catch (err) {
        setError(err.message || "Unable to load matches");
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  const filteredMatches = useMemo(() => {
    if (selectedStage === "All Stages") return matches;
    return matches.filter((m) => m.stage === selectedStage || m.group === selectedStage);
  }, [matches, selectedStage]);

  const { upcoming, live, finished } = useMemo(() => {
    const now = new Date();
    return {
      live: filteredMatches.filter((m) => m.status === "Live"),
      upcoming: filteredMatches.filter(
        (m) => m.status === "Not Started" && new Date(m.matchDate) > now
      ),
      finished: filteredMatches.filter((m) => m.status === "Finished"),
    };
  }, [filteredMatches]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-200px)] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div
            style={{
              width: 36,
              height: 36,
              border: "2px solid rgba(201,168,76,0.15)",
              borderTopColor: "var(--g-gold)",
              borderRadius: "50%",
            }}
            className="animate-spin"
          />
          <span
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 12,
              color: "var(--g-text)",
              letterSpacing: "0.08em",
            }}
          >
            Loading matches…
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 sm:space-y-9 pb-12">
      {/* Page header */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
        <p
          style={{
            fontFamily: "var(--font-body)",
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.25em",
            color: "var(--g-gold-dim)",
            textTransform: "uppercase",
            marginBottom: 8,
          }}
        >
          Tournament
        </p>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(32px,5vw,52px)",
            color: "var(--g-cream)",
            letterSpacing: "0.02em",
            lineHeight: 1.05,
            marginBottom: 10,
          }}
        >
          ALL MATCHES
        </h1>
        <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--g-text)" }}>
          View all fixtures and make your predictions
        </p>
      </motion.div>

      {/* Stage filter */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span
          style={{
            fontFamily: "var(--font-body)",
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.15em",
            color: "var(--g-text)",
            textTransform: "uppercase",
          }}
        >
          Filter:
        </span>
        <select
          value={selectedStage}
          onChange={(e) => setSelectedStage(e.target.value)}
          style={{
            fontFamily: "var(--font-body)",
            fontSize: 13,
            color: "var(--g-cream)",
            background: "rgba(20,18,6,0.85)",
            border: "1px solid rgba(201,168,76,0.2)",
            borderRadius: 8,
            padding: "8px 12px",
            cursor: "pointer",
          }}
          className="focus:outline-none focus:border-[rgba(201,168,76,0.4)]"
        >
          {STAGE_OPTIONS.map((s) => (
            <option key={s} value={s} style={{ background: "var(--g-dark)" }}>
              {s}
            </option>
          ))}
        </select>
        {!loading && (
          <span style={{ fontFamily: "var(--font-body)", fontSize: 11, color: "var(--g-muted)" }}>
            {filteredMatches.length} matches
          </span>
        )}
      </div>

      {error && (
        <div
          style={{
            background: "rgba(139,32,32,0.1)",
            border: "1px solid rgba(139,32,32,0.3)",
            borderRadius: 8,
            padding: "14px 18px",
          }}
        >
          <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "#ff6b6b" }}>
            {error}
          </p>
        </div>
      )}

      {/* Live matches */}
      {live.length > 0 && (
        <>
          <Divider label="Live Now" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {live.map((match) => (
              <MatchCard
                key={match._id}
                match={match}
                onClick={() => router.push(`/user/matches/${match._id}`)}
              />
            ))}
          </div>
        </>
      )}

      {/* Upcoming matches */}
      {upcoming.length > 0 && (
        <>
          <Divider label="Upcoming" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {upcoming.map((match) => (
              <MatchCard
                key={match._id}
                match={match}
                onClick={() => router.push(`/user/matches/${match._id}`)}
              />
            ))}
          </div>
        </>
      )}

      {/* Finished matches */}
      {finished.length > 0 && (
        <>
          <Divider label="Results" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {finished.map((match) => (
              <MatchCard
                key={match._id}
                match={match}
                onClick={() => router.push(`/user/matches/${match._id}`)}
              />
            ))}
          </div>
        </>
      )}

      {filteredMatches.length === 0 && !loading && !error && (
        <div
          style={{
            background: "linear-gradient(135deg, rgba(20,18,6,0.85) 0%, rgba(12,11,6,0.85) 100%)",
            border: "1px solid rgba(201,168,76,0.12)",
            borderRadius: 16,
            padding: "64px 32px",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 16 }}>🏁</div>
          <p
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 24,
              color: "var(--g-cream)",
              marginBottom: 8,
            }}
          >
            NO MATCHES FOUND
          </p>
          <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--g-text)" }}>
            Try selecting a different stage
          </p>
        </div>
      )}
    </div>
  );
}
