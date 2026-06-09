/*
 * Leaderboard Page
 * Displays paginated rankings of top users by total points with medal icons.
 */

"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { fetchLeaderboard } from "@/lib/api";
import { ChevronLeft, ChevronRight, Trophy, Zap } from "lucide-react";

/* Determine medal icon based on rank */
function getMedalIcon(rank) {
  if (rank === 1) return "🥇";
  if (rank === 2) return "🥈";
  if (rank === 3) return "🥉";
  return null;
}

function getRankColor(rank) {
  if (rank === 1) return "text-amber-400";
  if (rank === 2) return "text-gray-300";
  if (rank === 3) return "text-orange-400";
  return "text-gray-400";
}

function getRankBgColor(rank) {
  if (rank === 1) return "bg-amber-500/10 border-amber-500/30";
  if (rank === 2) return "bg-gray-500/10 border-gray-500/30";
  if (rank === 3) return "bg-orange-500/10 border-orange-500/30";
  return "bg-white/5 border-white/10";
}

function PointsBadge({ points }) {
  return (
    <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500/15 border border-indigo-500/30">
      <Zap size={16} className="text-indigo-400" />
      <span className="font-bold text-indigo-300 tabular-nums">{points}</span>
    </div>
  );
}

function LeaderboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [leaderboard, setLeaderboard] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalUsers: 0,
    usersPerPage: 100,
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const currentPage = parseInt(searchParams.get("page")) || 1;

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
    }
  };

  const handleNextPage = () => {
    if (currentPage < pagination.totalPages) {
      router.push(`/user/leaderboard?page=${currentPage + 1}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-180px)] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-gray-400">
          <div className="h-10 w-10 rounded-full border-2 border-white/20 border-t-white/80 animate-spin" />
          <span className="text-sm tracking-wide">Loading leaderboard…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header — responsive layout */}
      <div className="flex flex-col gap-4 sm:gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[9px] sm:text-[10px] text-gray-500 uppercase tracking-widest mb-1 flex items-center gap-2">
            <Trophy size={13} className="text-amber-400" />
            Leaderboard
          </p>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
            Global Rankings
          </h1>
        </div>
        <div className="flex items-center gap-3 text-xs sm:text-sm text-gray-400">
          <span className="font-semibold">
            {pagination.totalUsers.toLocaleString()} players
          </span>
          <span className="text-gray-600">•</span>
          <span>
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
        </div>
      </div>

      {/* Error message */}
      {message && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 sm:px-5 py-3 sm:py-4 text-xs sm:text-sm text-red300">
          {message}
        </div>
      )}

      {/* Empty state */}
      {leaderboard.length === 0 ? (
        <div className="rounded-2xl border border-white/8 bg-[#111629] p-8 sm:p-16 text-center space-y-4">
          <div className="text-4xl sm:text-5xl">📊</div>
          <p className="text-base sm:text-lg font-bold text-white">
            No players found
          </p>
          <p className="text-xs sm:text-sm text-gray-400">Try again later</p>
        </div>
      ) : (
        <>
          {/* Desktop View */}
          <div className="hidden md:block">
            <div className="grid grid-cols-[80px_1fr_1fr] gap-4 px-6 py-4 rounded-t-2xl border-b border-white/10 bg-white/3 text-[10px] font-bold uppercase tracking-widest text-gray-500">
              <div>Rank</div>
              <div>Player</div>
              <div className="text-right">Points</div>
            </div>

            <div className="space-y-2 rounded-b-2xl border border-t-0 border-white/10 bg-[#111629]/50 overflow-hidden">
              {leaderboard.map((user, index) => {
                const medal = getMedalIcon(user.rank);
                const rankColor = getRankColor(user.rank);
                const rankBgColor = getRankBgColor(user.rank);

                return (
                  <div
                    key={user._id}
                    className={`grid grid-cols-[80px_1fr_1fr] gap-4 px-6 py-4 items-center transition-colors duration-150 border-b border-white/5 last:border-0 hover:bg-white/5 ${
                      index === 0 ? "bg-amber-500/5" : ""
                    }`}
                  >
                    {/* Rank */}
                    <div
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${rankBgColor}`}
                    >
                      {medal && <span className="text-lg">{medal}</span>}
                      <span className={`font-bold text-sm ${rankColor}`}>
                        #{user.rank}
                      </span>
                    </div>

                    {/* Player Name */}
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white text-sm flex-shrink-0">
                        {user.fullName
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                      <p className="text-sm font-semibold text-white truncate">
                        {user.fullName}
                      </p>
                    </div>

                    {/* Points */}
                    <div className="text-right">
                      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500/15 border border-indigo-500/30">
                        <Zap size={14} className="text-indigo-400" />
                        <span className="font-bold text-indigo-300 tabular-nums">
                          {user.totalPoints}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile View — stacked cards */}
          <div className="md:hidden space-y-3">
            {leaderboard.map((user) => {
              const medal = getMedalIcon(user.rank);
              const rankColor = getRankColor(user.rank);
              const rankBgColor = getRankBgColor(user.rank);

              return (
                <div
                  key={user._id}
                  className={`rounded-xl border p-4 transition-colors duration-150 flex items-center justify-between gap-3 ${
                    user.rank <= 3
                      ? "border-white/10 bg-white/5"
                      : "border-white/8 bg-[#111629]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div
                      className={`flex items-center gap-1 px-2 py-1.5 rounded-lg border flex-shrink-0 ${rankBgColor}`}
                    >
                      {medal && <span className="text-base">{medal}</span>}
                      <span className={`font-bold text-xs ${rankColor}`}>
                        #{user.rank}
                      </span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white text-xs flex-shrink-0">
                      {user.fullName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                    <p className="text-sm font-semibold text-white truncate">
                      {user.fullName}
                    </p>
                  </div>
                  <PointsBadge points={user.totalPoints} />
                </div>
              );
            })}
          </div>

          {/* Pagination Controls — responsive */}
          {pagination.totalPages > 1 && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-4">
              <button
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                className="w-full sm:w-auto inline-flex items-center justify-center sm:justify-start gap-2 px-4 py-2.5 sm:py-2 rounded-lg border border-white/10 text-gray-300 hover:bg-white/5 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
              >
                <ChevronLeft size={16} />
                <span>Previous</span>
              </button>

              <div className="flex items-center justify-center gap-2 overflow-x-auto">
                {Array.from({ length: Math.min(5, pagination.totalPages) }).map(
                  (_, i) => {
                    let pageNum;
                    if (pagination.totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= pagination.totalPages - 2) {
                      pageNum = pagination.totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    if (pageNum < 1 || pageNum > pagination.totalPages)
                      return null;

                    return (
                      <button
                        key={pageNum}
                        onClick={() =>
                          router.push(`/user/leaderboard?page=${pageNum}`)
                        }
                        className={`h-8 w-8 text-xs font-medium rounded-lg transition-colors flex-shrink-0 ${
                          currentPage === pageNum
                            ? "bg-indigo-600 text-white"
                            : "border border-white/10 text-gray-400 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  }
                )}
              </div>

              <button
                onClick={handleNextPage}
                disabled={currentPage === pagination.totalPages}
                className="w-full sm:w-auto inline-flex items-center justify-center sm:justify-start gap-2 px-4 py-2.5 sm:py-2 rounded-lg border border-white/10 text-gray-300 hover:bg-white/5 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
              >
                <span>Next</span>
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* Wrap in Suspense so useSearchParams() doesn't break static prerendering */
export default function LeaderboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[calc(100vh-180px)] flex items-center justify-center">
          <div className="flex flex-col items-center gap-4 text-gray-400">
            <div className="h-10 w-10 rounded-full border-2 border-white/20 border-t-white/80 animate-spin" />
            <span className="text-sm tracking-wide">Loading leaderboard…</span>
          </div>
        </div>
      }
    >
      <LeaderboardContent />
    </Suspense>
  );
}
