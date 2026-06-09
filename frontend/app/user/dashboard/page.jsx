/*
 * User Dashboard Page
 * Professional dashboard with real-time statistics, leaderboard preview, and upcoming match.
 */

"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Trophy, Target, TrendingUp, Crown, Calendar, Clock } from "lucide-react";
import { getUser, getToken, getUserDashboardStats, saveUser } from "@/lib/api";

function renderFlag(flag, size = "md") {
  const cls = size === "sm" ? "w-8 h-6 object-cover rounded shadow-sm" : "w-12 h-9 object-cover rounded shadow-sm";
  const emojiCls = size === "sm" ? "text-2xl" : "text-3xl";

  if (!flag) return <span className={emojiCls}>🏳️</span>;
  if (flag.startsWith("http") || flag.startsWith("//")) {
    return <img src={flag} alt="flag" className={cls} />;
  }
  return <span className={emojiCls}>{flag}</span>;
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function StatCard({ icon: Icon, label, value, subtitle, color = "indigo", trend, onClick }) {
  const colors = {
    indigo: "from-indigo-500/20 to-indigo-600/5 border-indigo-500/30 text-indigo-400",
    amber: "from-amber-500/20 to-amber-600/5 border-amber-500/30 text-amber-400",
    emerald: "from-emerald-500/20 to-emerald-600/5 border-emerald-500/30 text-emerald-400",
    purple: "from-purple-500/20 to-purple-600/5 border-purple-500/30 text-purple-400",
  };

  return (
    <motion.div
      whileHover={{ scale: onClick ? 1.02 : 1 }}
      onClick={onClick}
      className={`rounded-2xl border bg-gradient-to-br backdrop-blur-xl p-6 transition-all ${colors[color]} ${onClick ? "cursor-pointer hover:border-opacity-50" : ""}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl bg-${color}-500/10`}>
          <Icon className={`text-${color}-400`} size={24} />
        </div>
        {trend && (
          <div className="flex items-center gap-1 text-xs font-bold text-emerald-400">
            <TrendingUp size={14} />
            <span>{trend}</span>
          </div>
        )}
      </div>
      <div className="space-y-1">
        <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">
          {label}
        </p>
        <p className="text-3xl font-black text-white tabular-nums">{value}</p>
        {subtitle && <p className="text-xs text-gray-400 mt-2">{subtitle}</p>}
      </div>
    </motion.div>
  );
}

function LeaderboardCard({ topUsers, userRank, currentUserId }) {
  if (!topUsers || topUsers.length === 0) return null;

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0d1022] overflow-hidden">
      <div className="px-5 py-4 border-b border-white/10 bg-gradient-to-r from-amber-500/10 to-transparent">
        <div className="flex items-center gap-3">
          <Crown className="text-amber-400" size={20} />
          <h3 className="text-lg font-black text-white">Top Players</h3>
        </div>
        <p className="text-xs text-gray-500 mt-1">Current tournament leaders</p>
      </div>
      
      <div className="divide-y divide-white/5">
        {topUsers.map((user, index) => {
          const isCurrentUser = user._id?.toString() === currentUserId?.toString();
          return (
            <div
              key={user._id}
              className={`px-5 py-3.5 flex items-center gap-4 transition-colors ${isCurrentUser ? "bg-indigo-500/10" : "hover:bg-white/[0.02]"}`}
            >
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white/5 flex-shrink-0">
                {index === 0 ? (
                  <span className="text-lg">🥇</span>
                ) : index === 1 ? (
                  <span className="text-lg">🥈</span>
                ) : index === 2 ? (
                  <span className="text-lg">🥉</span>
                ) : (
                  <span className="text-sm font-bold text-gray-500">#{index + 1}</span>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-bold truncate ${isCurrentUser ? "text-indigo-300" : "text-white"}`}>
                  {user.name || "Unknown User"} {isCurrentUser && <span className="text-xs text-indigo-400">(You)</span>}
                </p>
              </div>
              
              <div className="flex items-center gap-1.5">
                <Trophy className="text-amber-400" size={14} />
                <span className="text-sm font-black text-amber-300 tabular-nums">
                  {user.points || 0}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {userRank > 5 && (
        <div className="px-5 py-3 bg-white/[0.02] border-t border-white/10">
          <p className="text-xs text-gray-500 text-center">
            Your rank: <span className="font-bold text-gray-300">#{userRank}</span>
          </p>
        </div>
      )}
    </div>
  );
}

function UpcomingMatchCard({ match, router }) {
  if (!match) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#0d1022] p-8 text-center">
        <div className="text-4xl mb-3">🏁</div>
        <p className="text-sm font-bold text-white">No upcoming matches</p>
        <p className="text-xs text-gray-500 mt-1">Check back later</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0d1022] overflow-hidden">
      <div className="px-5 py-4 border-b border-white/10 bg-gradient-to-r from-indigo-500/10 to-transparent">
        <div className="flex items-center gap-3">
          <Calendar className="text-indigo-400" size={20} />
          <h3 className="text-lg font-black text-white">Next Match</h3>
        </div>
        <p className="text-xs text-gray-500 mt-1">Make your prediction now</p>
      </div>

      <div className="p-5">
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
          {match.group && (
            <>
              <span className="font-semibold text-gray-400">{match.group}</span>
              <span className="text-gray-700">·</span>
            </>
          )}
          <Clock size={12} />
          <span>{formatDate(match.matchDate)}</span>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 mb-5">
          <div className="flex flex-col items-center gap-2 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/10">
              {renderFlag(match.homeTeamFlag, "sm")}
            </div>
            <span className="text-sm font-bold text-white leading-tight line-clamp-2">
              {match.homeTeam}
            </span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <span className="text-xs font-bold uppercase tracking-widest text-gray-600">
              VS
            </span>
          </div>

          <div className="flex flex-col items-center gap-2 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/10">
              {renderFlag(match.awayTeamFlag, "sm")}
            </div>
            <span className="text-sm font-bold text-white leading-tight line-clamp-2">
              {match.awayTeam}
            </span>
          </div>
        </div>

        <button
          onClick={() => router.push(`/user/matches/${match._id}`)}
          className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-3 text-sm font-bold text-white transition-colors shadow-lg shadow-indigo-500/25"
        >
          Predict This Match
        </button>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = getToken();
    const userData = getUser();

    if (!token || !userData) {
      router.push("/login");
      return;
    }

    setUser(userData);

    (async () => {
      try {
        setLoading(true);
        const res = await getUserDashboardStats();
        setStats(res.data);
        
        // Update user points in localStorage from fresh backend data
        if (res.data.totalPoints !== userData.points) {
          const updatedUser = { ...userData, points: res.data.totalPoints };
          saveUser(updatedUser);
          setUser(updatedUser);
        }
      } catch (err) {
        setError(err.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  if (loading || !user) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-4 text-gray-400">
          <div className="h-10 w-10 rounded-full border-2 border-white/20 border-t-white/80 animate-spin" />
          <span className="text-sm tracking-wide">Loading dashboard…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-2"
      >
        <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.35em] text-indigo-400">
          Dashboard
        </p>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
          Welcome back, {user.name}! 👋
        </h1>
        <p className="text-sm text-gray-400">
          Track your predictions and climb the leaderboard
        </p>
      </motion.div>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-5 py-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {stats && (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            <StatCard
              icon={Trophy}
              label="Total Points"
              value={stats.totalPoints}
              subtitle="Keep predicting to earn more"
              color="amber"
            />
            
            <StatCard
              icon={Target}
              label="Predictions Made"
              value={stats.predictionsMade}
              subtitle={`${stats.finishedPredictions} matches finished`}
              color="indigo"
              onClick={() => router.push("/user/predictions")}
            />
            
            <StatCard
              icon={Crown}
              label="Your Rank"
              value={`#${stats.userRank}`}
              subtitle="Out of all players"
              color="purple"
              onClick={() => router.push("/user/leaderboard")}
            />
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
            {/* Leaderboard Preview */}
            {stats.topUsers && stats.topUsers.length > 0 && (
              <LeaderboardCard
                topUsers={stats.topUsers}
                userRank={stats.userRank}
                currentUserId={stats.currentUser?._id}
              />
            )}

            {/* Upcoming Match */}
            <UpcomingMatchCard match={stats.upcomingMatch} router={router} />
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              onClick={() => router.push("/user/matches")}
              className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 p-5 text-left transition-all"
            >
              <div className="text-2xl mb-2">⚽</div>
              <h4 className="text-sm font-bold text-white mb-1">View Matches</h4>
              <p className="text-xs text-gray-500">Browse and predict upcoming fixtures</p>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              onClick={() => router.push("/user/leaderboard")}
              className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 p-5 text-left transition-all"
            >
              <div className="text-2xl mb-2">🏆</div>
              <h4 className="text-sm font-bold text-white mb-1">Leaderboard</h4>
              <p className="text-xs text-gray-500">See where you rank globally</p>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              onClick={() => router.push("/user/profile")}
              className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 p-5 text-left transition-all"
            >
              <div className="text-2xl mb-2">👤</div>
              <h4 className="text-sm font-bold text-white mb-1">Profile</h4>
              <p className="text-xs text-gray-500">Manage your account settings</p>
            </motion.button>
          </div>
        </>
      )}
    </div>
  );
}
