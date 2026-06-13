/*
 * Leaderboard Page — Goalytics Enhanced
 * Tactical dark aesthetic: warm blacks, gold accents, data-first layout
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Crown, Zap, ChevronLeft, ChevronRight } from "lucide-react";
import { fetchLeaderboard, getUser } from "@/lib/api";

function getPageFromUrl() {
  if (typeof window === "undefined") return 1;
  const p = new URLSearchParams(window.location.search).get("page");
  return parseInt(p) || 1;
}

function getMedalIcon(rank) {
  if (rank === 1) return "🥇";
  if (rank === 2) return "🥈";
  if (rank === 3) return "🥉";
  return null;
}

function LeaderboardRow({ user, currentUserId, delay }) {
  const medal = getMedalIcon(user.rank);
  const isCurrentUser = user._id === currentUserId;
  const isTop3 = user.rank <= 3;

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      style={{
        background: isCurrentUser
          ? "rgba(201,168,76,0.12)"
          : isTop3
            ? "rgba(201,168,76,0.05)"
            : "transparent",
        borderBottom: "1px solid rgba(201,168,76,0.06)",
        padding: "18px 24px",
        display: "grid",
        gridTemplateColumns: "80px 1fr auto",
        alignItems: "center",
        gap: 16,
        transition: "background 0.2s",
      }}
      className="hover:bg-[rgba(201,168,76,0.08)]"
    >
      {/* Rank */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "8px 12px",
          borderRadius: 8,
          background: isTop3
            ? "rgba(201,168,76,0.15)"
            : "rgba(201,168,76,0.06)",
          border: "1px solid rgba(201,168,76,0.2)",
        }}
      >
        {medal && <span style={{ fontSize: 20 }}>{medal}</span>}
        <span
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 16,
            color: isTop3 ? "var(--g-gold)" : "var(--g-text)",
            fontWeight: "bold",
          }}
        >
          #{user.rank}
        </span>
      </div>

      {/* Name */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            background: "linear-gradient(135deg, rgba(201,168,76,0.3), rgba(201,168,76,0.15))",
            border: "1px solid rgba(201,168,76,0.25)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "var(--font-display)",
            fontSize: 14,
            color: "var(--g-gold)",
            flexShrink: 0,
          }}
        >
          {(user.fullName || user.name || "?")
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2)}
        </div>
        <span
          style={{
            fontFamily: "var(--font-body)",
            fontSize: 14,
            fontWeight: 600,
            color: isCurrentUser ? "var(--g-gold)" : "var(--g-cream)",
          }}
        >
          {user.fullName || user.name || "Unknown"}
          {isCurrentUser && (
            <span
              style={{
                fontSize: 10,
                color: "var(--g-muted)",
                fontWeight: 400,
                marginLeft: 8,
              }}
            >
              (you)
            </span>
          )}
        </span>
      </div>

      {/* Points */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "8px 16px",
          borderRadius: 8,
          background: "rgba(201,168,76,0.1)",
          border: "1px solid rgba(201,168,76,0.2)",
        }}
      >
        <Zap size={14} style={{ color: "var(--g-gold)" }} />
        <span
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 18,
            color: "var(--g-gold)",
          }}
        >
          {user.totalPoints || user.points || 0}
        </span>
      </div>
    </motion.div>
  );
}

export default function LeaderboardPage() {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const [leaderboard, setLeaderboard] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalUsers: 0,
    usersPerPage: 100,
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [currentUserId, setCurrentUserId] = useState(null);

  useEffect(() => {
    const user = getUser();
    if (user) setCurrentUserId(user._id);

    const sync = () => setCurrentPage(getPageFromUrl());
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setMessage("");
        const res = await fetchLeaderboard(currentPage, 100);
        setLeaderboard(res.data || []);
        setPagination(res.pagination);
      } catch (err) {
        setMessage(err.message || "Failed to load leaderboard");
        setLeaderboard([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [currentPage]);

  const handlePrevPage = () => {
    if (currentPage > 1) {
      router.push(`/user/leaderboard?page=${currentPage - 1}`);
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < pagination.totalPages) {
      router.push(`/user/leaderboard?page=${currentPage + 1}`);
      setCurrentPage(currentPage + 1);
    }
  };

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
            Loading leaderboard…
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
          Rankings
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 10 }}>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(32px,5vw,52px)",
              color: "var(--g-cream)",
              letterSpacing: "0.02em",
              lineHeight: 1.05,
            }}
          >
            GLOBAL LEADERBOARD
          </h1>
          <Crown size={32} style={{ color: "var(--g-gold)" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--g-text)" }}>
            {pagination.totalUsers.toLocaleString()} players competing worldwide
          </p>
          <span style={{ color: "var(--g-muted)" }}>•</span>
          <p style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--g-muted)" }}>
            Page {pagination.currentPage} of {pagination.totalPages}
          </p>
        </div>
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

      {/* Leaderboard */}
      {leaderboard.length === 0 ? (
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
            NO PLAYERS FOUND
          </p>
          <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--g-text)" }}>
            Try again later
          </p>
        </div>
      ) : (
        <>
          <div
            style={{
              background: "linear-gradient(135deg, rgba(20,18,6,0.85) 0%, rgba(12,11,6,0.85) 100%)",
              border: "1px solid rgba(201,168,76,0.12)",
              borderRadius: 16,
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <div
              style={{
                background: "rgba(201,168,76,0.08)",
                borderBottom: "1px solid rgba(201,168,76,0.1)",
                padding: "16px 24px",
                display: "grid",
                gridTemplateColumns: "80px 1fr auto",
                gap: 16,
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: "0.2em",
                  color: "var(--g-muted)",
                  textTransform: "uppercase",
                }}
              >
                Rank
              </span>
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: "0.2em",
                  color: "var(--g-muted)",
                  textTransform: "uppercase",
                }}
              >
                Player
              </span>
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: "0.2em",
                  color: "var(--g-muted)",
                  textTransform: "uppercase",
                  textAlign: "right",
                }}
              >
                Points
              </span>
            </div>

            {/* Rows */}
            <div>
              {leaderboard.map((user, index) => (
                <LeaderboardRow
                  key={user._id}
                  user={user}
                  currentUserId={currentUserId}
                  delay={index * 0.03}
                />
              ))}
            </div>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
                flexWrap: "wrap",
              }}
            >
              <button
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 13,
                  fontWeight: 600,
                  letterSpacing: "0.05em",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 20px",
                  borderRadius: 8,
                  background: currentPage === 1 ? "rgba(201,168,76,0.05)" : "rgba(201,168,76,0.12)",
                  border: "1px solid rgba(201,168,76,0.2)",
                  color: currentPage === 1 ? "var(--g-muted)" : "var(--g-cream)",
                  cursor: currentPage === 1 ? "not-allowed" : "pointer",
                  transition: "all 0.2s",
                }}
                className={currentPage === 1 ? "" : "hover:bg-[rgba(201,168,76,0.2)]"}
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <span
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 12,
                  color: "var(--g-text)",
                }}
              >
                Page {currentPage} of {pagination.totalPages}
              </span>

              <button
                onClick={handleNextPage}
                disabled={currentPage === pagination.totalPages}
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: 13,
                  fontWeight: 600,
                  letterSpacing: "0.05em",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 20px",
                  borderRadius: 8,
                  background:
                    currentPage === pagination.totalPages
                      ? "rgba(201,168,76,0.05)"
                      : "rgba(201,168,76,0.12)",
                  border: "1px solid rgba(201,168,76,0.2)",
                  color: currentPage === pagination.totalPages ? "var(--g-muted)" : "var(--g-cream)",
                  cursor: currentPage === pagination.totalPages ? "not-allowed" : "pointer",
                  transition: "all 0.2s",
                }}
                className={currentPage === pagination.totalPages ? "" : "hover:bg-[rgba(201,168,76,0.2)]"}
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
