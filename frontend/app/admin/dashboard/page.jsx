/*
 * Admin Dashboard Page
 * Simple admin dashboard with essential system statistics.
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Users, Calendar, AlertCircle, Target } from "lucide-react";
import { getToken, getUser, getAdminDashboardStats } from "@/lib/api";

function StatCard({ icon: Icon, label, value, subtitle, color = "indigo", onClick }) {
  const colors = {
    indigo: "from-indigo-500/20 to-indigo-600/5 border-indigo-500/30 text-indigo-400",
    emerald: "from-emerald-500/20 to-emerald-600/5 border-emerald-500/30 text-emerald-400",
    amber: "from-amber-500/20 to-amber-600/5 border-amber-500/30 text-amber-400",
    red: "from-red-500/20 to-red-600/5 border-red-500/30 text-red-400",
  };

  return (
    <motion.div
      whileHover={{ scale: onClick ? 1.02 : 1 }}
      onClick={onClick}
      className={`rounded-2xl border bg-gradient-to-br backdrop-blur-xl p-6 transition-all ${colors[color]} ${onClick ? "cursor-pointer hover:border-opacity-50" : ""}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl bg-${color}-500/10`}>
          <Icon className={`text-${color}-400`} size={28} />
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">
          {label}
        </p>
        <p className="text-4xl font-black text-white tabular-nums">{value}</p>
        {subtitle && <p className="text-xs text-gray-400 mt-2">{subtitle}</p>}
      </div>
    </motion.div>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const [admin, setAdmin] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = getToken();
    const user = getUser();

    if (!token || !user || user.role !== "Admin") {
      router.push("/login");
      return;
    }

    setAdmin(user);

    (async () => {
      try {
        setLoading(true);
        const res = await getAdminDashboardStats();
        setStats(res.data);
      } catch (err) {
        setError(err.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  if (loading || !admin) {
    return (
      <div className="min-h-[calc(100vh-120px)] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-4 text-gray-400">
          <div className="h-10 w-10 rounded-full border-2 border-white/20 border-t-white/80 animate-spin" />
          <span className="text-sm tracking-wide">Loading dashboard…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-2"
      >
        <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-emerald-400">
          Admin Control
        </p>
        <h1 className="text-4xl font-black tracking-tight text-white">
          Dashboard Overview
        </h1>
        <p className="text-sm text-gray-400">
          Monitor system activity and manage platform operations
        </p>
      </motion.div>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-5 py-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {stats && (
        <>
          {/* Main Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard
              icon={Users}
              label="Total Users"
              value={stats.totalUsers}
              subtitle="Registered users (excluding admins)"
              color="indigo"
              onClick={() => router.push("/admin/users")}
            />
            
            <StatCard
              icon={Calendar}
              label="Total Matches"
              value={stats.totalMatches}
              subtitle="All matches in the system"
              color="emerald"
              onClick={() => router.push("/admin/matches")}
            />
            
            <StatCard
              icon={Target}
              label="Total Predictions"
              value={stats.totalPredictions}
              subtitle="Predictions made by all users"
              color="amber"
            />
            
            <StatCard
              icon={AlertCircle}
              label="Pending Withdrawals"
              value={stats.pendingWithdrawals}
              subtitle="Awaiting approval"
              color="red"
              onClick={() => router.push("/admin/withdrawals")}
            />
          </div>

          {/* Quick Actions */}
          <div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-500 mb-4">
              Quick Actions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                onClick={() => router.push("/admin/matches")}
                className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 p-6 text-left transition-all"
              >
                <div className="text-3xl mb-3">⚽</div>
                <h4 className="text-base font-bold text-white mb-1">Manage Matches</h4>
                <p className="text-xs text-gray-500">Create, edit and update match results</p>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                onClick={() => router.push("/admin/users")}
                className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 p-6 text-left transition-all"
              >
                <div className="text-3xl mb-3">👥</div>
                <h4 className="text-base font-bold text-white mb-1">Manage Users</h4>
                <p className="text-xs text-gray-500">View and manage user accounts</p>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                onClick={() => router.push("/admin/withdrawals")}
                className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 p-6 text-left transition-all"
              >
                <div className="text-3xl mb-3">💰</div>
                <h4 className="text-base font-bold text-white mb-1">Process Withdrawals</h4>
                <p className="text-xs text-gray-500">Review and approve withdrawal requests</p>
              </motion.button>
            </div>
          </div>

          {/* Welcome Card */}
          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-emerald-500/10 to-transparent p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-emerald-500/10 flex-shrink-0">
                <Users className="text-emerald-400" size={24} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-1">
                  Welcome, {admin.name}
                </h3>
                <p className="text-sm text-gray-400 mb-3">
                  Signed in as admin · {admin.email}
                </p>
                <p className="text-xs text-gray-500">
                  You have full access to manage matches, users, and withdrawal requests. 
                  Use the navigation menu or quick action buttons above to get started.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
