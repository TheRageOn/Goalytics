/*
 * User Predictions Page — Goalytics Enhanced
 * Tactical dark aesthetic: warm blacks, gold accents, data-first layout
 */

"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Target, TrendingUp, Award, Clock } from "lucide-react";
import { getUserPredictions, getToken } from "@/lib/api";

function renderFlag(flag, size = "sm") {
  const emojiCls = size === "sm" ? "text-xl" : "text-2xl";
  if (!flag) return <span className={emojiCls}>🏳️</span>;
  if (flag.startsWith("http") || flag.startsWith("//")) {
    return <img src={flag} alt="flag" className="w-7 h-5 object-cover rounded" />;
  }
  return <span className={emojiCls}>{flag}</span>;
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function StatusBadge({ status }) {
  if (status === "Live") {
    return (
      <span
        style={{
          fontFamily: "var(--font-body)",
          fontSize: 9,
          fontWeight: 700,
          letterSpacing: "0.12em",
          color: "#fff",
          background: "rgba(139,32,32,0.85)",
          border: "1px solid rgba(192,57,43,0.5)",
          padding: "3px 8px",
          borderRadius: 4,
          display: "inline-flex",
          alignItems: "center",
          gap: 4,
        }}
      >
        <span
          style={{
            width: 5,
            height: 5,
            borderRadius: "50%",
            background: "#fff",
            animation: "pulse-dot 1.1s ease-in-out infinite",
          }}
        />
        LIVE
      </span>
    );
  }

  if (status === "Finished") {
    return (
      <span
        style={{
          fontFamily: "var(--font-body)",
          fontSize: 9,
          fontWeight: 700,
          letterSpacing: "0.15em",
          color: "var(--g-muted)",
          background: "rgba(201,168,76,0.08)",
          border: "1px solid rgba(201,168,76,0.15)",
          padding: "3px 8px",
          borderRadius: 4,
          textTransform: "uppercase",
        }}
      >
        Finished
      </span>
    );
  }

  return (
    <span
      style={{
        fontFamily: "var(--font-body)",
        fontSize: 9,
        fontWeight: 700,
        letterSpacing: "0.15em",
        color: "var(--g-gold-dim)",
        background: "rgba(201,168,76,0.12)",
        border: "1px solid rgba(201,168,76,0.25)",
        padding: "3px 8px",
        borderRadius: 4,
        textTransform: "uppercase",
      }}
    >
      Upcoming
    </span>
  );
}

function PredictionCard({ prediction, onClick }) {
  const match = prediction.match;
  const used = prediction.predictionCount || 1;
  const remaining = Math.max(0, 3 - used);
  const canUpdate = match.status === "Not Started" && remaining > 0;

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
      <div style={{ padding: "20px 24px" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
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
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <Clock size={10} style={{ color: "var(--g-muted)" }} />
              <span style={{ fontFamily: "var(--font-body)", fontSize: 11, color: "var(--g-text)" }}>
                {formatDate(match.matchDate)}
              </span>
            </div>
          </div>
          <StatusBadge status={match.status} />
        </div>

        {/* Teams matchup */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr auto 1fr",
            alignItems: "center",
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "flex-end" }}>
            <span
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 13,
                fontWeight: 600,
                color: "var(--g-cream)",
                textAlign: "right",
              }}
            >
              {match.homeTeam}
            </span>
            {renderFlag(match.homeTeamFlag)}
          </div>

          <span
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 16,
              color: "rgba(201,168,76,0.25)",
              letterSpacing: "0.05em",
            }}
          >
            VS
          </span>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {renderFlag(match.awayTeamFlag)}
            <span
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 13,
                fontWeight: 600,
                color: "var(--g-cream)",
              }}
            >
              {match.awayTeam}
            </span>
          </div>
        </div>

        {/* Prediction & stats */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 16,
            padding: "16px 0",
            borderTop: "1px solid rgba(201,168,76,0.08)",
            borderBottom: "1px solid rgba(201,168,76,0.08)",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 9,
                fontWeight: 700,
                letterSpacing: "0.15em",
                color: "var(--g-muted)",
                textTransform: "uppercase",
                marginBottom: 6,
              }}
            >
              Your Prediction
            </p>
            <p style={{ fontFamily: "var(--font-display)", fontSize: 28, color: "var(--g-gold)" }}>
              {prediction.predictedHomeScore} – {prediction.predictedAwayScore}
            </p>
          </div>

          <div style={{ textAlign: "center" }}>
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 9,
                fontWeight: 700,
                letterSpacing: "0.15em",
                color: "var(--g-muted)",
                textTransform: "uppercase",
                marginBottom: 6,
              }}
            >
              Points
            </p>
            <p style={{ fontFamily: "var(--font-display)", fontSize: 28, color: "var(--g-gold)" }}>
              {match.status === "Finished" ? prediction.pointsAwarded || 0 : "—"}
            </p>
          </div>

          <div style={{ textAlign: "center" }}>
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 9,
                fontWeight: 700,
                letterSpacing: "0.15em",
                color: "var(--g-muted)",
                textTransform: "uppercase",
                marginBottom: 6,
              }}
            >
              Attempts
            </p>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: i < used ? "var(--g-gold)" : "rgba(201,168,76,0.15)",
                  }}
                />
              ))}
            </div>
            <p style={{ fontFamily: "var(--font-body)", fontSize: 11, color: "var(--g-text)", marginTop: 6 }}>
              {used} / 3 used
            </p>
          </div>
        </div>

        {/* Action button */}
        {canUpdate && (
          <button
            style={{
              marginTop: 16,
              width: "100%",
              fontFamily: "var(--font-display)",
              fontSize: 12,
              letterSpacing: "0.1em",
              background: "var(--g-gold)",
              color: "var(--g-black)",
              border: "none",
              borderRadius: 8,
              padding: "10px 16px",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            className="font-bold hover:brightness-110"
          >
            UPDATE PREDICTION ({remaining} LEFT)
          </button>
        )}
      </div>
    </motion.div>
  );
}

function StatCard({ icon: Icon, label, value, color = "var(--g-gold)" }) {
  return (
    <div
      style={{
        background: "linear-gradient(135deg, rgba(20,18,6,0.85) 0%, rgba(12,11,6,0.85) 100%)",
        border: "1px solid rgba(201,168,76,0.12)",
        borderRadius: 12,
        padding: "20px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 8,
          background: "rgba(201,168,76,0.08)",
          border: "1px solid rgba(201,168,76,0.2)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 12px",
        }}
      >
        <Icon size={20} style={{ color }} />
      </div>
      <p
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 32,
          color,
          lineHeight: 1,
          marginBottom: 6,
        }}
      >
        {value}
      </p>
      <p
        style={{
          fontFamily: "var(--font-body)",
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: "0.15em",
          color: "var(--g-text)",
          textTransform: "uppercase",
        }}
      >
        {label}
      </p>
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

  const validPredictions = useMemo(
    () => predictions.filter((p) => p.match !== null && p.match !== undefined),
    [predictions]
  );

  const sortedPredictions = useMemo(() => {
    return [...validPredictions].sort((a, b) => {
      const statusOrder = { Live: 0, "Not Started": 1, Finished: 2 };
      const aOrder = statusOrder[a.match.status] ?? 3;
      const bOrder = statusOrder[b.match.status] ?? 3;
      if (aOrder !== bOrder) return aOrder - bOrder;
      const aDate = new Date(a.match.matchDate);
      const bDate = new Date(b.match.matchDate);
      return a.match.status === "Finished" ? bDate - aDate : aDate - bDate;
    });
  }, [validPredictions]);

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
            Loading predictions…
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
          Your Activity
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
          MY PREDICTIONS
        </h1>
        <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--g-text)" }}>
          Track your predictions and points across all matches
        </p>
      </motion.div>

      {/* Error message */}
      {message && (
        <div
          style={{
            background: "rgba(139,32,32,0.1)",
            border: "1px solid rgba(139,32,32,0.3)",
            borderRadius: 8,
            padding: "14px 18px",
          }}
        >
          <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "#ff6b6b" }}>
            {message}
          </p>
        </div>
      )}

      {validPredictions.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard icon={Award} label="Total Points" value={totalPoints} color="var(--g-gold)" />
          <StatCard
            icon={Target}
            label="Predictions"
            value={validPredictions.length}
            color="var(--g-cream)"
          />
          <StatCard
            icon={TrendingUp}
            label="Finished"
            value={finished.length}
            color="var(--g-text)"
          />
        </div>
      )}

      {/* Empty state */}
      {validPredictions.length === 0 ? (
        <div
          style={{
            background: "linear-gradient(135deg, rgba(20,18,6,0.85) 0%, rgba(12,11,6,0.85) 100%)",
            border: "1px solid rgba(201,168,76,0.12)",
            borderRadius: 16,
            padding: "64px 32px",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 16 }}>📊</div>
          <p
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 24,
              color: "var(--g-cream)",
              marginBottom: 8,
            }}
          >
            NO PREDICTIONS YET
          </p>
          <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--g-text)", marginBottom: 24 }}>
            Head to Matches to make your first prediction
          </p>
          <button
            onClick={() => router.push("/user/matches")}
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 13,
              letterSpacing: "0.1em",
              background: "var(--g-gold)",
              color: "var(--g-black)",
              border: "none",
              borderRadius: 8,
              padding: "14px 28px",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            className="font-bold hover:brightness-110"
          >
            GO TO MATCHES →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedPredictions.map((pred) => (
            <PredictionCard
              key={pred._id}
              prediction={pred}
              onClick={() => router.push(`/user/matches/${pred.match._id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
