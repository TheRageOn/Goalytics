/*
 * User Dashboard Page
 * Displays user profile overview with statistics.
 * Verifies user authentication and protects route from unauthorized access.
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Trophy, User } from "lucide-react";
import { getUser, getToken } from "@/lib/api";

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = getToken();
    const userData = getUser();

    /* Verify authentication */
    if (!token || !userData) {
      router.push("/login");
      return;
    }

    setUser(userData);
  }, [router]);

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center text-white">
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <div className="relative z-10 space-y-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white/5 backdrop-blur-xl p-8 rounded-3xl border border-white/10"
      >
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 bg-green-400/20 rounded-full flex items-center justify-center">
            <User className="text-green-400" size={32} />
          </div>
          <div>
            <h2 className="text-3xl font-bold">
              Welcome back, {user.name}! 👋
            </h2>
            <p className="text-gray-400 mt-1">{user.email}</p>
          </div>
        </div>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-6">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10"
        >
          <div className="flex items-center gap-3 mb-3">
            <Trophy className="text-green-400" size={24} />
            <h3 className="text-lg font-semibold">Total Points</h3>
          </div>
          <p className="text-4xl font-bold text-green-400">
            {user.points || 0}
          </p>
          <p className="text-gray-400 text-sm mt-2">
            Keep predicting to earn more!
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10"
        >
          <h3 className="text-lg font-semibold mb-3">Predictions Made</h3>
          <p className="text-4xl font-bold">0</p>
          <p className="text-gray-400 text-sm mt-2">
            Start making predictions!
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10"
        >
          <h3 className="text-lg font-semibold mb-3">Accuracy</h3>
          <p className="text-4xl font-bold">--%</p>
          <p className="text-gray-400 text-sm mt-2">No predictions yet</p>
        </motion.div>
      </div>

      <div className="mt-12 text-center bg-white/5 backdrop-blur-xl p-12 rounded-3xl border border-white/10">
        <h2 className="text-3xl font-bold mb-4">
          ⚽ Match Predictions Coming Soon!
        </h2>
        <p className="text-gray-400 text-lg">
          We're working on bringing you live matches to predict. Stay tuned!
        </p>
      </div>
    </div>
  );
}
