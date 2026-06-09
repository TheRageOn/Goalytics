/*
 * Admin Withdrawal Requests Page
 * Displays pending withdrawal requests with user details and Esewa information.
 * Admin can mark withdrawals as completed after transferring payment via Esewa.
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  getToken,
  getUser,
  getPendingWithdrawals,
  getWithdrawalDetails,
  updateWithdrawalStatus,
} from "@/lib/api";
import {
  Check,
  Loader2,
  Eye,
  ArrowLeft,
  Wallet,
  Phone,
  User,
  Trophy,
} from "lucide-react";

export default function AdminWithdrawalsPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState(null);
  const [withdrawals, setWithdrawals] = useState([]);
  const [selectedWithdrawal, setSelectedWithdrawal] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /* ── Verify admin authentication ── */
  useEffect(() => {
    const token = getToken();
    const user = getUser();

    if (!token || !user || user.role !== "Admin") {
      router.push("/login");
      return;
    }

    setAdmin(user);
    loadWithdrawals();
  }, [router]);

  /* ── Auto-dismiss success message after 3 seconds ── */
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        setSuccess("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  /* ── Auto-dismiss error message after 3 seconds ── */
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  /* ── Load all pending withdrawals ── */
  const loadWithdrawals = async () => {
    try {
      setIsLoading(true);
      const data = await getPendingWithdrawals();
      setWithdrawals(data.withdrawals);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load withdrawals");
    } finally {
      setIsLoading(false);
    }
  };

  /* ── Handle approval ── */
  const handleApprove = async (withdrawalId) => {
    setIsProcessing(true);
    setError("");
    setSuccess("");

    try {
      await updateWithdrawalStatus(withdrawalId);
      setSuccess("✅ Withdrawal marked as completed!");
      setSelectedWithdrawal(null);

      setTimeout(() => {
        loadWithdrawals();
      }, 2000);
    } catch (err) {
      setError(err.message || "Failed to complete withdrawal");
    } finally {
      setIsProcessing(false);
    }
  };

  if (!admin) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center text-white">
        Loading…
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page header */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-3"
      >
        <p className="text-sm uppercase tracking-[0.35em] text-green-400">
          Withdrawal Management
        </p>
        <h1 className="text-4xl md:text-5xl font-bold">Withdrawal Requests</h1>
        <p className="text-gray-400 max-w-2xl">
          Review pending withdrawal requests and process payments via Esewa.
        </p>
      </motion.section>

      {/* Error and success messages */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-start gap-2.5 rounded-xl border border-red-500/25 bg-red-500/8 px-4 py-3"
          >
            <span className="text-red-400 mt-0.5 flex-shrink-0 text-sm">⚠</span>
            <p className="text-sm text-red-300 leading-snug">{error}</p>
          </motion.div>
        )}

        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-start gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/8 px-4 py-3"
          >
            <span className="text-emerald-400 mt-0.5 flex-shrink-0 text-sm">✓</span>
            <p className="text-sm text-emerald-300 leading-snug">{success}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main content: List or Detail view */}
      {selectedWithdrawal ? (
        /* Withdrawal detail view */
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="rounded-3xl border border-white/10 bg-white/5 p-8 space-y-8"
        >
          {/* Back button */}
          <button
            onClick={() => {
              setSelectedWithdrawal(null);
              setRejectionReason("");
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors text-sm"
          >
            <ArrowLeft size={16} />
            Back to List
          </button>

          {/* Header */}
          <div>
            <p className="text-xs uppercase tracking-widest text-green-400 mb-2">
              Withdrawal Request
            </p>
            <h2 className="text-3xl font-bold text-white">
              {selectedWithdrawal.pointsWithdrawn} Points Request
            </h2>
          </div>

          {/* User information */}
          <div className="rounded-2xl border border-white/8 bg-white/3 p-6 space-y-4">
            <h3 className="text-lg font-black text-white">👤 User Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-gray-500 mb-1">
                  Name
                </p>
                <p className="text-lg font-bold text-white">
                  {selectedWithdrawal.userId?.fullName}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-gray-500 mb-1">
                  Email
                </p>
                <p className="text-lg font-bold text-white">
                  {selectedWithdrawal.userId?.email}
                </p>
              </div>
            </div>
          </div>

          {/* Withdrawal details */}
          <div className="rounded-2xl border border-white/8 bg-white/3 p-6 space-y-4">
            <h3 className="text-lg font-black text-white">💰 Withdrawal Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-gray-500 mb-1">
                  Points
                </p>
                <div className="flex items-center gap-2">
                  <Trophy className="text-amber-400" size={20} />
                  <p className="text-2xl font-black text-amber-300">
                    {selectedWithdrawal.pointsWithdrawn}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-gray-500 mb-1">
                  Amount (NPR)
                </p>
                <p className="text-2xl font-black text-emerald-300">
                  Rs {selectedWithdrawal.amountInRupees}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-gray-500 mb-1">
                  Status
                </p>
                <div className="inline-block px-3 py-1 rounded-full bg-yellow-500/20 border border-yellow-500/50 text-yellow-300 text-sm font-bold">
                  Pending
                </div>
              </div>
            </div>
          </div>

          {/* Esewa payment details */}
          <div className="rounded-2xl border border-white/8 bg-white/3 p-6 space-y-4">
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              🏦 Esewa Payment Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-xl border border-white/6 bg-white/2 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-gray-500 mb-2">
                  <Phone size={14} />
                  Esewa ID
                </div>
                <p className="text-2xl font-bold text-white font-mono">
                  {selectedWithdrawal.esewaId}
                </p>
              </div>
              <div className="rounded-xl border border-white/6 bg-white/2 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-gray-500 mb-2">
                  <User size={14} />
                  Account Holder Name
                </div>
                <p className="text-2xl font-bold text-white">
                  {selectedWithdrawal.accountHolderName}
                </p>
              </div>
            </div>
            <div className="text-sm text-gray-400 border-l-2 border-yellow-500/50 pl-4">
              ⚠️ Transfer the amount to this Esewa account before marking as
              completed.
            </div>
          </div>

          {/* Action buttons */}
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
            <p className="text-sm text-emerald-300 mb-3">
              ✓ Transfer the payment to the Esewa account and then mark as completed
            </p>
            <motion.button
              whileHover={!isProcessing ? { scale: 1.02 } : {}}
              whileTap={!isProcessing ? { scale: 0.98 } : {}}
              onClick={() => handleApprove(selectedWithdrawal._id)}
              disabled={isProcessing}
              className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-white/8 disabled:cursor-not-allowed py-3 rounded-xl font-bold text-black transition-all flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="animate-spin w-4 h-4" size={18} />
                  <span>Processing…</span>
                </>
              ) : (
                <>
                  <Check size={18} />
                  <span>Mark as Completed</span>
                </>
              )}
            </motion.button>
          </div>
        </motion.div>
      ) : (
        /* Withdrawals list view */
        <div className="space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-12 text-gray-400">
              <Loader2 className="animate-spin mr-2" size={20} />
              Loading withdrawals…
            </div>
          ) : withdrawals.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-12 text-center">
              <Wallet className="mx-auto mb-4 text-gray-500" size={48} />
              <p className="text-gray-400 text-lg">No pending withdrawals</p>
              <p className="text-gray-600 text-sm mt-2">
                Check back later for new withdrawal requests
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {withdrawals.map((withdrawal) => (
                <motion.div
                  key={withdrawal._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-white/8 bg-white/5 p-6 hover:bg-white/8 transition-colors cursor-pointer"
                  onClick={() => setSelectedWithdrawal(withdrawal)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center font-bold text-white text-sm flex-shrink-0">
                          {withdrawal.userId?.fullName
                            ?.split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()
                            .slice(0, 2) || "U"}
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-white">
                            {withdrawal.userId?.fullName}
                          </h3>
                          <p className="text-sm text-gray-400">
                            {withdrawal.userId?.email}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="text-right space-y-1">
                      <div className="flex items-center justify-end gap-2">
                        <Trophy className="text-amber-400" size={18} />
                        <p className="text-2xl font-black text-amber-300">
                          {withdrawal.pointsWithdrawn}
                        </p>
                      </div>
                      <p className="text-sm text-emerald-400 font-bold">
                        Rs {withdrawal.amountInRupees}
                      </p>
                      <p className="text-xs text-gray-500 mt-2">
                        {new Date(withdrawal.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/8">
                    <span className="inline-block px-3 py-1 rounded-full bg-yellow-500/20 border border-yellow-500/50 text-yellow-300 text-xs font-bold">
                      Pending
                    </span>
                    <button
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500/20 hover:bg-green-500/30 border border-green-500/50 text-green-400 font-bold text-sm transition-colors"
                    >
                      <Eye size={16} />
                      View Details
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
