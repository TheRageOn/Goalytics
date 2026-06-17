/*
 * User Dashboard — Goalytics
 * JSX version · warm-black + gold tactical aesthetic
 */
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Trophy, Target, TrendingUp, Calendar, Clock, ChevronRight, Crown } from "lucide-react";
import { getUser, getToken, getUserDashboardStats, saveUser } from "@/lib/api";

/* ── helpers ───────────────────────────────────────────────────── */
function renderFlag(flag, size = "md") {
  const dim = size === "sm" ? { width: 36, height: 26 } : { width: 48, height: 36 };
  if (!flag) return <span style={{ fontSize: size === "sm" ? 22 : 28 }}>🏳️</span>;
  if (flag.startsWith("http") || flag.startsWith("//"))
    return <img src={flag} alt="flag" style={{ ...dim, objectFit: "cover", borderRadius: 3 }} />;
  return <span style={{ fontSize: size === "sm" ? 22 : 28 }}>{flag}</span>;
}

function fmt(dateString) {
  return new Date(dateString).toLocaleString("en-US", {
    weekday: "short", month: "short", day: "numeric",
    hour: "numeric", minute: "2-digit",
  });
}

/* ── AnimatedNumber ─────────────────────────────────────────────── */
function AnimatedNumber({ value, prefix = "", suffix = "" }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!value) return;
    const dur = 900;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(ease * value));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [value]);
  return <>{prefix}{display.toLocaleString()}{suffix}</>;
}

/* ── KPI card ───────────────────────────────────────────────────── */
function KpiCard({ icon: Icon, label, value, numericValue, sub, gold, onClick, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      whileHover={onClick ? { y: -2 } : {}}
      onClick={onClick}
      style={{
        background: gold
          ? "linear-gradient(135deg,rgba(201,168,76,0.14) 0%,rgba(16,14,4,0.9) 100%)"
          : "rgba(16,14,4,0.85)",
        border: gold ? "1px solid rgba(201,168,76,0.38)" : "1px solid rgba(201,168,76,0.11)",
        borderRadius: 12,
        padding: "22px 24px",
        cursor: onClick ? "pointer" : "default",
        position: "relative",
        overflow: "hidden",
        transition: "border-color .2s",
      }}
    >
      {gold && (
        <div style={{
          position: "absolute", top: 0, right: 0,
          width: 140, height: 140,
          background: "radial-gradient(circle at top right,rgba(201,168,76,0.18),transparent 70%)",
          pointerEvents: "none",
        }} />
      )}

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div style={{
          background: gold ? "rgba(201,168,76,0.22)" : "rgba(201,168,76,0.08)",
          border: "1px solid rgba(201,168,76,0.2)",
          borderRadius: 8,
          padding: 10,
          display: "inline-flex",
        }}>
          <Icon size={18} style={{ color: "var(--g-gold)" }} />
        </div>
        {onClick && <ChevronRight size={15} style={{ color: "var(--g-muted)" }} />}
      </div>

      <p style={{
        fontFamily: "var(--font-body)", fontSize: 10, fontWeight: 700,
        letterSpacing: "0.18em", textTransform: "uppercase",
        color: "var(--g-text)", marginBottom: 6,
      }}>
        {label}
      </p>

      <p style={{
        fontFamily: "var(--font-display)",
        fontSize: "clamp(34px,3.8vw,46px)",
        color: gold ? "var(--g-gold)" : "var(--g-cream)",
        lineHeight: 1, marginBottom: sub ? 6 : 0,
      }}>
        {numericValue !== undefined
          ? <AnimatedNumber value={numericValue} />
          : value}
      </p>

      {sub && (
        <p style={{
          fontFamily: "var(--font-body)", fontSize: 12,
          color: "var(--g-muted)", lineHeight: 1.4,
        }}>
          {sub}
        </p>
      )}
    </motion.div>
  );
}

/* ── Leaderboard ────────────────────────────────────────────────── */
function LeaderboardPanel({ topUsers, userRank, currentUserId }) {
  if (!topUsers?.length) return null;
  const medals = ["🥇", "🥈", "🥉"];
  const maxPts = topUsers[0]?.points || 1;

  return (
    <div style={{
      background: "rgba(16,14,4,0.85)",
      border: "1px solid rgba(201,168,76,0.11)",
      borderRadius: 12, overflow: "hidden",
    }}>
      {/* header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "18px 24px",
        borderBottom: "1px solid rgba(201,168,76,0.1)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Crown size={17} style={{ color: "var(--g-gold)" }} />
          <span style={{
            fontFamily: "var(--font-display)", fontSize: 17,
            color: "var(--g-cream)", letterSpacing: "0.04em",
          }}>
            TOP PLAYERS
          </span>
        </div>
        {userRank > 5 && (
          <span style={{
            fontFamily: "var(--font-body)", fontSize: 11, color: "var(--g-text)",
          }}>
            Your rank:{" "}
            <strong style={{ color: "var(--g-gold)", fontWeight: 700 }}>#{userRank}</strong>
          </span>
        )}
      </div>

      {/* rows */}
      {topUsers.map((u, i) => {
        const isMe = u._id?.toString() === currentUserId?.toString();
        const barW = Math.round((u.points / maxPts) * 100);
        return (
          <motion.div
            key={u._id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.05 + i * 0.06 }}
            style={{
              display: "flex", alignItems: "center", gap: 14,
              padding: "13px 24px",
              background: isMe ? "rgba(201,168,76,0.07)" : "transparent",
              borderBottom: i < topUsers.length - 1 ? "1px solid rgba(201,168,76,0.06)" : "none",
            }}
          >
            {/* rank */}
            <span style={{
              fontFamily: i < 3 ? "inherit" : "var(--font-display)",
              fontSize: i < 3 ? 18 : 15,
              color: "var(--g-gold-dim)",
              width: 30, textAlign: "center", flexShrink: 0,
            }}>
              {i < 3 ? medals[i] : `#${i + 1}`}
            </span>

            {/* name */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{
                fontFamily: "var(--font-body)", fontSize: 13, fontWeight: 600,
                color: isMe ? "var(--g-gold)" : "var(--g-cream)",
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}>
                {u.name || "Unknown"}
                {isMe && (
                  <span style={{
                    fontSize: 10, color: "var(--g-muted)",
                    fontWeight: 400, marginLeft: 6,
                  }}>
                    you
                  </span>
                )}
              </p>
            </div>

            {/* bar */}
            <div style={{ width: 80, height: 3, borderRadius: 2, background: "rgba(201,168,76,0.1)", overflow: "hidden" }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${barW}%` }}
                transition={{ delay: 0.35 + i * 0.06, duration: 0.65, ease: "easeOut" }}
                style={{
                  height: "100%", borderRadius: 2,
                  background: isMe ? "var(--g-gold)" : "rgba(201,168,76,0.35)",
                }}
              />
            </div>

            {/* pts */}
            <span style={{
              fontFamily: "var(--font-display)", fontSize: 15,
              color: isMe ? "var(--g-gold)" : "var(--g-text)",
              width: 52, textAlign: "right", flexShrink: 0,
            }}>
              {(u.points || 0).toLocaleString()}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}

/* ── Next Match ─────────────────────────────────────────────────── */
function NextMatchPanel({ match, router }) {
  if (!match) {
    return (
      <div style={{
        background: "rgba(16,14,4,0.85)",
        border: "1px solid rgba(201,168,76,0.11)",
        borderRadius: 12, padding: "40px 24px",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        gap: 10, textAlign: "center",
      }}>
        <span style={{ fontSize: 36 }}>🏁</span>
        <p style={{ fontFamily: "var(--font-display)", fontSize: 16, color: "var(--g-cream)", letterSpacing: "0.04em" }}>
          NO UPCOMING MATCHES
        </p>
        <p style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--g-muted)" }}>
          All predictions locked — check back soon
        </p>
      </div>
    );
  }

  return (
    <div style={{
      background: "rgba(16,14,4,0.85)",
      border: "1px solid rgba(201,168,76,0.11)",
      borderRadius: 12, overflow: "hidden",
      display: "flex", flexDirection: "column",
    }}>
      {/* header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "18px 24px",
        borderBottom: "1px solid rgba(201,168,76,0.1)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Calendar size={17} style={{ color: "var(--g-gold)" }} />
          <span style={{
            fontFamily: "var(--font-display)", fontSize: 17,
            color: "var(--g-cream)", letterSpacing: "0.04em",
          }}>
            NEXT MATCH
          </span>
        </div>
        <span style={{
          fontFamily: "var(--font-body)", fontSize: 9, fontWeight: 700,
          letterSpacing: "0.14em", color: "#fff",
          background: "rgba(139,32,32,0.8)",
          border: "1px solid rgba(192,57,43,0.45)",
          padding: "3px 9px", borderRadius: 4,
        }}>
          PREDICT NOW
        </span>
      </div>

      {/* body */}
      <div style={{ padding: "20px 24px 24px", flex: 1, display: "flex", flexDirection: "column", gap: 18 }}>
        {/* meta */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {match.group && (
            <span style={{
              fontFamily: "var(--font-body)", fontSize: 10, fontWeight: 700,
              color: "var(--g-gold-dim)",
              background: "rgba(201,168,76,0.1)",
              padding: "2px 8px", borderRadius: 3,
            }}>
              {match.group}
            </span>
          )}
          <Clock size={11} style={{ color: "var(--g-muted)" }} />
          <span style={{ fontFamily: "var(--font-body)", fontSize: 11, color: "var(--g-text)" }}>
            {fmt(match.matchDate)}
          </span>
        </div>

        {/* teams row */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr auto 1fr",
          alignItems: "center",
          gap: 16,
        }}>
          {/* home */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, textAlign: "center" }}>
            <div style={{
              width: 64, height: 50, borderRadius: 8,
              background: "rgba(201,168,76,0.06)",
              border: "1px solid rgba(201,168,76,0.14)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              {renderFlag(match.homeTeamFlag, "sm")}
            </div>
            <span style={{
              fontFamily: "var(--font-body)", fontSize: 13, fontWeight: 600,
              color: "var(--g-cream)", lineHeight: 1.2,
            }}>
              {match.homeTeam}
            </span>
          </div>

          {/* vs */}
          <span style={{
            fontFamily: "var(--font-display)", fontSize: 20,
            color: "rgba(201,168,76,0.2)", letterSpacing: "0.04em",
          }}>
            VS
          </span>

          {/* away */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, textAlign: "center" }}>
            <div style={{
              width: 64, height: 50, borderRadius: 8,
              background: "rgba(201,168,76,0.06)",
              border: "1px solid rgba(201,168,76,0.14)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              {renderFlag(match.awayTeamFlag, "sm")}
            </div>
            <span style={{
              fontFamily: "var(--font-body)", fontSize: 13, fontWeight: 600,
              color: "var(--g-cream)", lineHeight: 1.2,
            }}>
              {match.awayTeam}
            </span>
          </div>
        </div>

        {/* CTA */}
        <button
          onClick={() => router.push(`/user/matches/${match._id}`)}
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 13, letterSpacing: "0.1em",
            background: "var(--g-gold)", color: "var(--g-black)",
            border: "none", borderRadius: 8,
            padding: "14px 16px",
            cursor: "pointer", width: "100%",
            boxShadow: "0 4px 20px rgba(201,168,76,0.22)",
            transition: "filter .15s, box-shadow .15s",
            marginTop: "auto",
          }}
          onMouseEnter={e => {
            e.currentTarget.style.filter = "brightness(1.1)";
            e.currentTarget.style.boxShadow = "0 6px 28px rgba(201,168,76,0.38)";
          }}
          onMouseLeave={e => {
            e.currentTarget.style.filter = "brightness(1)";
            e.currentTarget.style.boxShadow = "0 4px 20px rgba(201,168,76,0.22)";
          }}
        >
          MAKE YOUR PREDICTION →
        </button>
      </div>
    </div>
  );
}

/* ── Section label ──────────────────────────────────────────────── */
function SectionLabel({ children }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
      <div style={{ flex: 1, height: 1, background: "rgba(201,168,76,0.1)" }} />
      <span style={{
        fontFamily: "var(--font-body)", fontSize: 9, fontWeight: 700,
        letterSpacing: "0.22em", textTransform: "uppercase",
        color: "var(--g-muted)",
      }}>
        {children}
      </span>
      <div style={{ flex: 1, height: 1, background: "rgba(201,168,76,0.1)" }} />
    </div>
  );
}

/* ── Quick action tile ──────────────────────────────────────────── */
function ActionTile({ icon: Icon, title, desc, onClick, delay = 0 }) {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.button
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "rgba(16,14,4,0.85)",
        border: hovered ? "1px solid rgba(201,168,76,0.28)" : "1px solid rgba(201,168,76,0.11)",
        borderRadius: 12, padding: "20px 22px",
        textAlign: "left", cursor: "pointer",
        transition: "border-color .2s, transform .2s",
        transform: hovered ? "translateY(-2px)" : "translateY(0)",
        display: "flex", flexDirection: "column", gap: 10,
      }}
    >
      <div style={{
        width: 38, height: 38, borderRadius: 8,
        background: hovered ? "rgba(201,168,76,0.14)" : "rgba(201,168,76,0.07)",
        border: "1px solid rgba(201,168,76,0.18)",
        display: "flex", alignItems: "center", justifyContent: "center",
        transition: "background .2s",
      }}>
        <Icon size={18} style={{ color: "var(--g-gold)" }} />
      </div>

      <div>
        <p style={{
          fontFamily: "var(--font-display)", fontSize: 15,
          color: "var(--g-cream)", letterSpacing: "0.04em", marginBottom: 5,
        }}>
          {title}
        </p>
        <p style={{
          fontFamily: "var(--font-body)", fontSize: 12,
          color: "var(--g-muted)", lineHeight: 1.45,
        }}>
          {desc}
        </p>
      </div>
    </motion.button>
  );
}

/* ── Page ───────────────────────────────────────────────────────── */
export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = getToken();
    const userData = getUser();
    if (!token || !userData) { router.push("/login"); return; }
    setUser(userData);

    (async () => {
      try {
        const res = await getUserDashboardStats();
        setStats(res.data);
        if (res.data.totalPoints !== userData.points) {
          const updated = { ...userData, points: res.data.totalPoints };
          saveUser(updated);
          setUser(updated);
        }
      } catch (err) {
        setError(err.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  /* loading */
  if (loading || !user) {
    return (
      <div style={{
        minHeight: "calc(100vh - 80px)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <div style={{
            width: 34, height: 34,
            border: "2px solid rgba(201,168,76,0.12)",
            borderTopColor: "var(--g-gold)",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
          }} />
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          <span style={{
            fontFamily: "var(--font-body)", fontSize: 12,
            color: "var(--g-text)", letterSpacing: "0.08em",
          }}>
            Loading dashboard…
          </span>
        </div>
      </div>
    );
  }

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div style={{ paddingBottom: 56, display: "flex", flexDirection: "column", gap: 28 }}>

      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{ display: "flex", flexDirection: "column", gap: 8 }}
      >
        <p style={{
          fontFamily: "var(--font-body)", fontSize: 10, fontWeight: 700,
          letterSpacing: "0.24em", textTransform: "uppercase",
          color: "var(--g-gold-dim)",
        }}>
          {greeting}
        </p>
        <h1 style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(34px, 5.5vw, 56px)",
          color: "var(--g-cream)",
          letterSpacing: "0.02em", lineHeight: 1.0,
        }}>
          {user.name.toUpperCase()}
        </h1>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 2 }}>
          <span style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            fontFamily: "var(--font-body)", fontSize: 10, fontWeight: 700,
            letterSpacing: "0.12em", color: "#fff",
            background: "rgba(139,32,32,0.85)",
            border: "1px solid rgba(192,57,43,0.5)",
            padding: "3px 9px", borderRadius: 4,
          }}>
            <span style={{
              width: 6, height: 6, borderRadius: "50%", background: "#fff",
              animation: "pdot 1.1s ease-in-out infinite",
            }} />
            LIVE
          </span>
          <style>{`@keyframes pdot{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.3;transform:scale(.6)}}`}</style>
          <span style={{
            fontFamily: "var(--font-body)", fontSize: 13, color: "var(--g-text)",
          }}>
            FIFA World Cup 2026 · Group Stage
          </span>
        </div>
      </motion.div>

      {/* ── Error ── */}
      {error && (
        <div style={{
          background: "rgba(139,32,32,0.1)",
          border: "1px solid rgba(139,32,32,0.3)",
          borderRadius: 8, padding: "14px 18px",
        }}>
          <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "#ff6b6b" }}>
            {error}
          </p>
        </div>
      )}

      {stats && (
        <>
          {/* ── KPI row ── */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 14,
          }}>
            <KpiCard
              icon={Trophy}
              label="Total Points"
              numericValue={stats.totalPoints}
              value={stats.totalPoints.toLocaleString()}
              sub="Keep predicting to earn more"
              gold
              delay={0}
            />
            <KpiCard
              icon={Target}
              label="Predictions"
              numericValue={stats.predictionsMade}
              value={String(stats.predictionsMade)}
              sub={`${stats.finishedPredictions} matches finished`}
              onClick={() => router.push("/user/predictions")}
              delay={0.06}
            />
            <KpiCard
              icon={TrendingUp}
              label="Global Rank"
              value={`#${stats.userRank}`}
              sub="Out of all players"
              onClick={() => router.push("/user/leaderboard")}
              delay={0.12}
            />
          </div>

          <SectionLabel>Tournament</SectionLabel>

          {/* ── Two-column ── */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 16,
          }}>
            {stats.topUsers?.length > 0 && (
              <LeaderboardPanel
                topUsers={stats.topUsers}
                userRank={stats.userRank}
                currentUserId={stats.currentUser?._id}
              />
            )}
            <NextMatchPanel match={stats.upcomingMatch} router={router} />
          </div>

          <SectionLabel>Quick actions</SectionLabel>

          {/* ── Actions ── */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 14,
          }}>
            <ActionTile
              icon={Trophy}
              title="VIEW MATCHES"
              desc="Browse all 104 fixtures and lock in your predictions"
              onClick={() => router.push("/user/matches")}
              delay={0}
            />
            <ActionTile
              icon={Crown}
              title="LEADERBOARD"
              desc="See the full global ranking and where you stand"
              onClick={() => router.push("/user/leaderboard")}
              delay={0.06}
            />
            <ActionTile
              icon={Target}
              title="PROFILE"
              desc="Update your account details and preferences"
              onClick={() => router.push("/user/profile")}
              delay={0.12}
            />
          </div>
        </>
      )}
    </div>
  );
}
