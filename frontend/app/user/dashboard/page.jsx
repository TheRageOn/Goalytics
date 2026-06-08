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
    <div className="relative z-10 space-y-8 sm:space-y-10 md:space-y-12">
      {/* Welcome card — responsive padding and text sizing */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white/5 backdrop-blur-xl p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-white/10"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-green-400/20 rounded-full flex items-center justify-center flex-shrink-0">
            <User className="text-green-400" size={28} className="sm:w-8 sm:h-8" />
          </div>
          <div className="min-w-0">
            <h2 className="text-2xl sm:text-3xl font-bold leading-tight truncate">
              Welcome back, {user.name}! 👋
            </h2>
            <p className="text-gray-400 mt-1 text-sm sm:text-base truncate">
              {user.email}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Stats grid — responsive columns and spacing */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-white/5 backdrop-blur-xl p-6 sm:p-8 rounded-2xl border border-white/10 hover:border-white/20 transition-all"
        >
          <div className="flex items-center gap-3 mb-4">
            <Trophy className="text-green-400 flex-shrink-0" size={24} />
            <h3 className="text-base sm:text-lg font-semibold">Total Points</h3>
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-green-400">
            {user.points || 0}
          </p>
          <p className="text-gray-400 text-xs sm:text-sm mt-3">
            Keep predicting to earn more!
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-white/5 backdrop-blur-xl p-6 sm:p-8 rounded-2xl border border-white/10 hover:border-white/20 transition-all"
        >
          <h3 className="text-base sm:text-lg font-semibold mb-4">
            Predictions Made
          </h3>
          <p className="text-3xl sm:text-4xl font-bold">0</p>
          <p className="text-gray-400 text-xs sm:text-sm mt-3">
            Start making predictions!
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-white/5 backdrop-blur-xl p-6 sm:p-8 rounded-2xl border border-white/10 hover:border-white/20 transition-all sm:col-span-2 lg:col-span-1"
        >
          <h3 className="text-base sm:text-lg font-semibold mb-4">Accuracy</h3>
          <p className="text-3xl sm:text-4xl font-bold">--%</p>
          <p className="text-gray-400 text-xs sm:text-sm mt-3">
            No predictions yet
          </p>
        </motion.div>
      </div>

      {/* Coming soon section — responsive text and padding */}
      <div className="mt-8 sm:mt-10 md:mt-12 text-center bg-white/5 backdrop-blur-xl p-8 sm:p-12 rounded-2xl sm:rounded-3xl border border-white/10">
        <h2 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4">
          ⚽ Match Predictions Coming Soon!
        </h2>
        <p className="text-gray-400 text-sm sm:text-base lg:text-lg">
          We're working on bringing you live matches to predict. Stay tuned!
        </p>
      </div>
    </div>
  );
}
