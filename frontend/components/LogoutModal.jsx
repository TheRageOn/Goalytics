/*
 * LogoutModal
 * Confirmation dialog shown before logging out.
 * Rendered as a portal-style fixed overlay with backdrop blur.
 */

"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LogOut, X } from "lucide-react";

export default function LogoutModal({ isOpen, onConfirm, onCancel }) {
  /* Close on Escape key */
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onCancel]);

  return (
    <AnimatePresence>
      {isOpen && (
        /* Backdrop */
        <motion.div
          key="logout-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[200] flex items-center justify-center px-4 bg-black/70 backdrop-blur-sm"
          onClick={onCancel}
        >
          {/* Card — stop click propagation so clicking inside doesn't close */}
          <motion.div
            key="logout-card"
            initial={{ opacity: 0, scale: 0.93, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 12 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-[#0f1525] p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={onCancel}
              className="absolute top-4 right-4 h-7 w-7 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 border border-white/8 text-gray-400 hover:text-white transition-colors"
              aria-label="Cancel"
            >
              <X size={14} />
            </button>

            {/* Icon */}
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 mb-5">
              <LogOut size={22} className="text-red-400" />
            </div>

            {/* Text */}
            <h2 className="text-lg font-black text-white mb-1">
              Log out?
            </h2>
            <p className="text-sm text-gray-400 mb-7 leading-relaxed">
              You'll need to sign in again to access your account.
            </p>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={onCancel}
                className="flex-1 rounded-xl border border-white/10 bg-white/4 hover:bg-white/8 px-4 py-2.5 text-sm font-semibold text-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className="flex-1 rounded-xl bg-red-600 hover:bg-red-500 px-4 py-2.5 text-sm font-bold text-white transition-colors shadow-[0_4px_16px_rgba(239,68,68,0.25)]"
              >
                Yes, log out
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
