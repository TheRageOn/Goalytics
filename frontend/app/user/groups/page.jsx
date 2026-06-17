/*
 * User Groups Page
 * Displays tournament groups - matches dashboard aesthetic
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { fetchGroups, getToken, getUser } from "@/lib/api";

/* Render flag image or emoji placeholder */
function renderFlag(flag) {
  if (!flag) return "🏳️";
  if (flag.startsWith("http") || flag.startsWith("//")) {
    return (
      <img src={flag} alt="flag" className="w-5 h-4 object-cover rounded-sm" />
    );
  }
  return <span className="text-base">{flag}</span>;
}

export default function Groups() {
  const router = useRouter();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = getToken();
    const user = getUser();
    if (!token || !user) {
      router.push("/login");
      return;
    }

    const loadGroups = async () => {
      try {
        setLoading(true);
        const data = await fetchGroups();
        setGroups(data.data || []);
      } catch (err) {
        setError(err.message || "Unable to load groups");
      } finally {
        setLoading(false);
      }
    };

    loadGroups();
  }, [router]);

  return (
    <div className="space-y-8">
      {/* Header - minimal like dashboard */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p 
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '9px',
            fontWeight: 700,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: 'var(--g-gold)',
            marginBottom: '12px'
          }}
        >
          GROUP STAGE
        </p>
        <h1 
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(28px, 4vw, 36px)',
            color: 'var(--g-cream)',
            letterSpacing: '0.01em',
            marginBottom: '8px'
          }}
        >
          TOURNAMENT GROUPS
        </h1>
        <p style={{
          fontFamily: 'var(--font-body)',
          fontSize: '13px',
          color: 'var(--g-muted)',
          maxWidth: '560px'
        }}>
          FIFA World Cup 2026 · Group Stage
        </p>
      </motion.section>

      {/* Content */}
      {loading ? (
        <div 
          style={{
            background: 'rgba(16,14,4,0.85)',
            border: '1px solid rgba(201,168,76,0.11)',
            borderRadius: '12px',
            padding: '48px',
            textAlign: 'center'
          }}
        >
          <div 
            style={{
              display: 'inline-block',
              width: '32px',
              height: '32px',
              border: '3px solid rgba(201,168,76,0.15)',
              borderTopColor: 'var(--g-gold)',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite'
            }}
          />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : error ? (
        <div 
          style={{
            background: 'rgba(139,32,32,0.12)',
            border: '1px solid rgba(139,32,32,0.28)',
            borderRadius: '12px',
            padding: '32px',
            textAlign: 'center',
            color: 'var(--g-rust-bright)',
            fontSize: '13px'
          }}
        >
          {error}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {groups.map((group, idx) => (
            <motion.div
              key={group.group}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              style={{
                background: 'rgba(16,14,4,0.85)',
                border: '1px solid rgba(201,168,76,0.11)',
                borderRadius: '12px',
                padding: '18px',
                transition: 'border-color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = 'rgba(201,168,76,0.28)'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(201,168,76,0.11)'}
            >
              {/* Group Header */}
              <div style={{ marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid rgba(201,168,76,0.08)' }}>
                <p style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '8px',
                  fontWeight: 700,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: 'var(--g-text)',
                  marginBottom: '6px'
                }}>
                  GROUP
                </p>
                <h2 style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '24px',
                  color: 'var(--g-cream)',
                  letterSpacing: '0.02em'
                }}>
                  {group.group}
                </h2>
              </div>

              {/* Teams */}
              <div className="space-y-2">
                {group.teams.map((team) => (
                  <div
                    key={team.name}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      background: 'rgba(0,0,0,0.3)',
                      border: '1px solid rgba(201,168,76,0.06)',
                      borderRadius: '8px',
                      padding: '10px 12px',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(201,168,76,0.04)';
                      e.currentTarget.style.borderColor = 'rgba(201,168,76,0.15)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(0,0,0,0.3)';
                      e.currentTarget.style.borderColor = 'rgba(201,168,76,0.06)';
                    }}
                  >
                    {/* Flag */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '32px',
                      height: '32px',
                      borderRadius: '6px',
                      background: 'rgba(201,168,76,0.06)',
                      flexShrink: 0
                    }}>
                      {renderFlag(team.flag)}
                    </div>
                    
                    {/* Team Name */}
                    <span style={{
                      fontFamily: 'var(--font-body)',
                      fontSize: '12px',
                      fontWeight: 500,
                      color: 'var(--g-cream)',
                      flex: 1
                    }}>
                      {team.name}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
