/*
 * LogoutModal
 * Confirmation dialog - matches dashboard minimal aesthetic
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
          transition={{ duration: 0.15 }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            background: 'rgba(0,0,0,0.75)',
            backdropFilter: 'blur(8px)',
          }}
          onClick={onCancel}
        >
          {/* Card */}
          <motion.div
            key="logout-card"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '400px',
              background: 'rgba(16,14,4,0.98)',
              border: '1px solid rgba(201,168,76,0.18)',
              borderRadius: '12px',
              padding: '32px',
              boxShadow: '0 16px 48px rgba(0,0,0,0.5)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={onCancel}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                width: '28px',
                height: '28px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '6px',
                background: 'rgba(0,0,0,0.3)',
                border: '1px solid rgba(201,168,76,0.08)',
                color: 'var(--g-muted)',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(201,168,76,0.08)';
                e.currentTarget.style.color = 'var(--g-gold)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(0,0,0,0.3)';
                e.currentTarget.style.color = 'var(--g-muted)';
              }}
              aria-label="Cancel"
            >
              <X size={14} strokeWidth={2.5} />
            </button>

            {/* Icon */}
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '48px',
              height: '48px',
              borderRadius: '10px',
              background: 'rgba(139,32,32,0.12)',
              border: '1px solid rgba(139,32,32,0.25)',
              marginBottom: '20px',
            }}>
              <LogOut size={22} style={{ color: 'var(--g-rust-bright)' }} strokeWidth={2.5} />
            </div>

            {/* Text */}
            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '22px',
              color: 'var(--g-cream)',
              letterSpacing: '0.01em',
              marginBottom: '8px',
            }}>
              LOG OUT?
            </h2>
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: '13px',
              color: 'var(--g-muted)',
              lineHeight: '1.5',
              marginBottom: '28px',
            }}>
              You'll need to sign in again to access your account.
            </p>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={onCancel}
                style={{
                  flex: 1,
                  fontFamily: 'var(--font-body)',
                  fontSize: '12px',
                  fontWeight: 600,
                  padding: '12px 16px',
                  borderRadius: '8px',
                  border: '1px solid rgba(201,168,76,0.15)',
                  background: 'rgba(0,0,0,0.3)',
                  color: 'var(--g-text)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(201,168,76,0.06)';
                  e.currentTarget.style.color = 'var(--g-cream)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(0,0,0,0.3)';
                  e.currentTarget.style.color = 'var(--g-text)';
                }}
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                style={{
                  flex: 1,
                  fontFamily: 'var(--font-body)',
                  fontSize: '12px',
                  fontWeight: 700,
                  padding: '12px 16px',
                  borderRadius: '8px',
                  border: '1px solid var(--g-rust)',
                  background: 'var(--g-rust)',
                  color: 'white',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  boxShadow: '0 4px 16px rgba(139,32,32,0.25)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--g-rust-bright)';
                  e.currentTarget.style.borderColor = 'var(--g-rust-bright)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'var(--g-rust)';
                  e.currentTarget.style.borderColor = 'var(--g-rust)';
                }}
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
