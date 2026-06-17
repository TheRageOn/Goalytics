/*
 * Match Detail Page - Goalytics Gold/Black Aesthetic
 * Matches dashboard minimal design
 */

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  fetchMatchById,
  createPrediction,
  getUserPredictions,
  updatePrediction,
} from "@/lib/api";
import { ArrowLeft, Trophy, Target } from "lucide-react";

function renderFlag(flag) {
  if (!flag) return <span style={{ fontSize: '32px' }}>🏳️</span>;
  if (flag.startsWith("http") || flag.startsWith("//")) {
    return (
      <img
        src={flag}
        alt="flag"
        style={{ width: 56, height: 40, objectFit: 'cover', borderRadius: 6 }}
      />
    );
  }
  return <span style={{ fontSize: '32px' }}>{flag}</span>;
}

function StatusBadge({ status }) {
  const config = {
    "Not Started": { label: "UPCOMING", bg: 'rgba(201,168,76,0.1)', text: 'var(--g-gold)', border: 'rgba(201,168,76,0.2)' },
    "Live": { label: "LIVE", bg: 'rgba(139,32,32,0.15)', text: 'var(--g-rust-bright)', border: 'rgba(139,32,32,0.3)' },
    "Finished": { label: "FINISHED", bg: 'rgba(0,0,0,0.3)', text: 'var(--g-muted)', border: 'rgba(201,168,76,0.08)' },
  };
  const s = config[status] || config["Not Started"];
  
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      fontFamily: 'var(--font-body)',
      fontSize: '9px',
      fontWeight: 700,
      letterSpacing: '0.15em',
      padding: '6px 12px',
      borderRadius: '6px',
      background: s.bg,
      color: s.text,
      border: `1px solid ${s.border}`,
    }}>
      {status === "Live" && (
        <span style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: 'var(--g-rust-bright)',
          animation: 'pulse 2s ease-in-out infinite',
        }} />
      )}
      {s.label}
    </span>
  );
}

export default function MatchDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { id } = params || {};

  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [submitting, setSubmitting] = useState(false);

  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);

  const [existingPrediction, setExistingPrediction] = useState(null);
  const [remainingUpdates, setRemainingUpdates] = useState(3);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        setLoading(true);
        const data = await fetchMatchById(id);
        setMatch(data.data);
      } catch (err) {
        setMessage({ text: err.message || "Failed to load match", type: "error" });
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  useEffect(() => {
    if (!match) return;
    (async () => {
      try {
        const res = await getUserPredictions();
        const preds = res.data || [];
        const mine = preds.find((p) => {
          const pm = p.match && (p.match._id || p.match);
          return pm === match._id;
        });
        if (mine) {
          setExistingPrediction(mine);
          setHomeScore(mine.predictedHomeScore ?? 0);
          setAwayScore(mine.predictedAwayScore ?? 0);
          const used = mine.predictionCount || 1;
          setRemainingUpdates(Math.max(0, 3 - used));
          setEditing(false);
        } else {
          setRemainingUpdates(3);
          setEditing(true);
        }
      } catch {}
    })();
  }, [match]);

  const isPredictable = () => {
    if (!match) return false;
    return new Date(match.matchDate) > new Date() && match.status === "Not Started";
  };

  const handleSubmit = async () => {
    if (!isPredictable()) {
      setMessage({ text: "Prediction window is closed", type: "error" });
      return;
    }
    
    try {
      setSubmitting(true);
      setMessage({ text: "", type: "" });
      
      if (!existingPrediction) {
        const res = await createPrediction({
          matchId: match._id,
          predictedHomeScore: Number(homeScore),
          predictedAwayScore: Number(awayScore),
        });
        setExistingPrediction(res.data);
        setRemainingUpdates(Math.max(0, 3 - (res.data.predictionCount || 1)));
        setEditing(false);
        setMessage({ text: "Prediction saved!", type: "success" });
      } else {
        if (remainingUpdates <= 0) {
          setMessage({ text: "No updates remaining", type: "error" });
          return;
        }
        const res = await updatePrediction(existingPrediction._id || existingPrediction.id, {
          predictedHomeScore: Number(homeScore),
          predictedAwayScore: Number(awayScore),
        });
        setExistingPrediction(res.data);
        setRemainingUpdates(Math.max(0, 3 - (res.data.predictionCount || 1)));
        setEditing(false);
        setMessage({ text: "Prediction updated!", type: "success" });
      }
    } catch (err) {
      setMessage({ text: err.message || "Failed to save", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: 'calc(100vh - 200px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            display: 'inline-block',
            width: 32,
            height: 32,
            border: '3px solid rgba(201,168,76,0.15)',
            borderTopColor: 'var(--g-gold)',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  if (!match) {
    return (
      <div style={{
        background: 'rgba(139,32,32,0.12)',
        border: '1px solid rgba(139,32,32,0.28)',
        borderRadius: '12px',
        padding: '32px',
        textAlign: 'center',
        color: 'var(--g-rust-bright)',
        fontSize: '13px',
      }}>
        {message.text || "Match not found"}
      </div>
    );
  }

  const isLocked = !isPredictable();
  const canUpdate = isPredictable() && existingPrediction && remainingUpdates > 0;

  return (
    <div style={{ fontFamily: 'var(--font-body)' }}>
      {/* Back Button */}
      <button
        onClick={() => router.push("/user/matches")}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '24px',
          padding: '8px 14px',
          borderRadius: '8px',
          background: 'rgba(16,14,4,0.85)',
          border: '1px solid rgba(201,168,76,0.11)',
          color: 'var(--g-text)',
          fontSize: '12px',
          fontWeight: 500,
          cursor: 'pointer',
          transition: 'all 0.2s',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'rgba(201,168,76,0.28)';
          e.currentTarget.style.color = 'var(--g-cream)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'rgba(201,168,76,0.11)';
          e.currentTarget.style.color = 'var(--g-text)';
        }}
      >
        <ArrowLeft size={14} />
        Back to Matches
      </button>

      {/* Match Card */}
      <div style={{
        background: 'rgba(16,14,4,0.85)',
        border: '1px solid rgba(201,168,76,0.15)',
        borderRadius: '12px',
        padding: '24px',
        marginBottom: '20px',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: '9px',
              fontWeight: 700,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: 'var(--g-text)',
              marginBottom: '6px',
            }}>
              {match.group || "World Cup 2026"}
            </p>
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: '11px',
              color: 'var(--g-muted)',
            }}>
              {match.venue}
            </p>
          </div>
          <StatusBadge status={match.status} />
        </div>

        {/* Teams */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          gap: '24px',
          alignItems: 'center',
        }}>
          {/* Home Team */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 72,
              height: 72,
              borderRadius: '12px',
              background: 'rgba(0,0,0,0.3)',
              border: '1px solid rgba(201,168,76,0.08)',
            }}>
              {renderFlag(match.homeTeamFlag)}
            </div>
            <span style={{
              fontFamily: 'var(--font-body)',
              fontSize: '14px',
              fontWeight: 600,
              color: 'var(--g-cream)',
              textAlign: 'center',
            }}>
              {match.homeTeam}
            </span>
            <span style={{
              fontFamily: 'var(--font-body)',
              fontSize: '9px',
              fontWeight: 700,
              letterSpacing: '0.15em',
              color: 'var(--g-muted)',
            }}>
              HOME
            </span>
          </div>

          {/* VS / Score */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', minWidth: 100 }}>
            {match.status === "Finished" ? (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                fontFamily: 'var(--font-display)',
                fontSize: '36px',
                fontWeight: 900,
                color: 'var(--g-cream)',
              }}>
                <span>{match.homeScore ?? 0}</span>
                <span style={{ color: 'var(--g-muted)', fontSize: '24px' }}>:</span>
                <span>{match.awayScore ?? 0}</span>
              </div>
            ) : (
              <span style={{
                fontFamily: 'var(--font-display)',
                fontSize: '24px',
                fontWeight: 700,
                color: 'var(--g-text)',
              }}>
                VS
              </span>
            )}
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: '11px',
              color: 'var(--g-muted)',
              textAlign: 'center',
            }}>
              {new Date(match.matchDate).toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}
              <br />
              <span style={{ color: 'var(--g-text)', fontWeight: 600 }}>
                {new Date(match.matchDate).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </p>
          </div>

          {/* Away Team */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 72,
              height: 72,
              borderRadius: '12px',
              background: 'rgba(0,0,0,0.3)',
              border: '1px solid rgba(201,168,76,0.08)',
            }}>
              {renderFlag(match.awayTeamFlag)}
            </div>
            <span style={{
              fontFamily: 'var(--font-body)',
              fontSize: '14px',
              fontWeight: 600,
              color: 'var(--g-cream)',
              textAlign: 'center',
            }}>
              {match.awayTeam}
            </span>
            <span style={{
              fontFamily: 'var(--font-body)',
              fontSize: '9px',
              fontWeight: 700,
              letterSpacing: '0.15em',
              color: 'var(--g-muted)',
            }}>
              AWAY
            </span>
          </div>
        </div>
      </div>

      {/* Grid Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '20px' }}>
        {/* Prediction Form */}
        <div style={{
          background: 'rgba(16,14,4,0.85)',
          border: '1px solid rgba(201,168,76,0.11)',
          borderRadius: '12px',
          padding: '20px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Target size={16} style={{ color: 'var(--g-gold)' }} />
            <h2 style={{
              fontFamily: 'var(--font-body)',
              fontSize: '13px',
              fontWeight: 700,
              color: 'var(--g-cream)',
            }}>
              {existingPrediction && !editing ? "Your Prediction" : "Make Prediction"}
            </h2>
          </div>

          {existingPrediction && !editing ? (
            <div style={{ marginBottom: '20px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '16px',
                padding: '20px',
                borderRadius: '10px',
                background: 'rgba(201,168,76,0.06)',
                border: '1px solid rgba(201,168,76,0.15)',
              }}>
                <span style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '32px',
                  fontWeight: 900,
                  color: 'var(--g-cream)',
                }}>
                  {homeScore}
                </span>
                <span style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '24px',
                  color: 'var(--g-muted)',
                }}>
                  –
                </span>
                <span style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '32px',
                  fontWeight: 900,
                  color: 'var(--g-cream)',
                }}>
                  {awayScore}
                </span>
              </div>
            </div>
          ) : (
            <div style={{ marginBottom: '20px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                padding: '16px',
                borderRadius: '10px',
                background: 'rgba(0,0,0,0.3)',
                border: '1px solid rgba(201,168,76,0.08)',
              }}>
                {/* Home Score */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                  <span style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '10px',
                    color: 'var(--g-muted)',
                  }}>
                    {match.homeTeam}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      onClick={() => setHomeScore(Math.max(0, homeScore - 1))}
                      disabled={isLocked || submitting || homeScore <= 0}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '6px',
                        background: 'rgba(201,168,76,0.08)',
                        border: '1px solid rgba(201,168,76,0.15)',
                        color: 'var(--g-cream)',
                        fontSize: '16px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        opacity: (isLocked || submitting || homeScore <= 0) ? 0.3 : 1,
                      }}
                    >
                      −
                    </button>
                    <span style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '28px',
                      fontWeight: 900,
                      color: 'var(--g-cream)',
                      width: 40,
                      textAlign: 'center',
                    }}>
                      {homeScore}
                    </span>
                    <button
                      onClick={() => setHomeScore(homeScore + 1)}
                      disabled={isLocked || submitting}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '6px',
                        background: 'rgba(201,168,76,0.08)',
                        border: '1px solid rgba(201,168,76,0.15)',
                        color: 'var(--g-cream)',
                        fontSize: '16px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        opacity: (isLocked || submitting) ? 0.3 : 1,
                      }}
                    >
                      +
                    </button>
                  </div>
                </div>

                <span style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '20px',
                  color: 'var(--g-muted)',
                }}>
                  –
                </span>

                {/* Away Score */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                  <span style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '10px',
                    color: 'var(--g-muted)',
                  }}>
                    {match.awayTeam}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      onClick={() => setAwayScore(Math.max(0, awayScore - 1))}
                      disabled={isLocked || submitting || awayScore <= 0}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '6px',
                        background: 'rgba(201,168,76,0.08)',
                        border: '1px solid rgba(201,168,76,0.15)',
                        color: 'var(--g-cream)',
                        fontSize: '16px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        opacity: (isLocked || submitting || awayScore <= 0) ? 0.3 : 1,
                      }}
                    >
                      −
                    </button>
                    <span style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '28px',
                      fontWeight: 900,
                      color: 'var(--g-cream)',
                      width: 40,
                      textAlign: 'center',
                    }}>
                      {awayScore}
                    </span>
                    <button
                      onClick={() => setAwayScore(awayScore + 1)}
                      disabled={isLocked || submitting}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '6px',
                        background: 'rgba(201,168,76,0.08)',
                        border: '1px solid rgba(201,168,76,0.15)',
                        color: 'var(--g-cream)',
                        fontSize: '16px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        opacity: (isLocked || submitting) ? 0.3 : 1,
                      }}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '12px' }}>
            {editing && existingPrediction && (
              <button
                onClick={() => setEditing(false)}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '8px',
                  background: 'rgba(0,0,0,0.3)',
                  border: '1px solid rgba(201,168,76,0.11)',
                  color: 'var(--g-text)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            )}
            <button
              onClick={handleSubmit}
              disabled={isLocked || submitting}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '8px',
                background: isLocked || submitting ? 'rgba(74,69,53,0.5)' : 'var(--g-gold)',
                border: `1px solid ${isLocked || submitting ? 'rgba(201,168,76,0.15)' : 'var(--g-gold)'}`,
                color: isLocked || submitting ? 'rgba(168,159,133,0.6)' : 'var(--g-black)',
                fontSize: '12px',
                fontWeight: 700,
                cursor: isLocked || submitting ? 'not-allowed' : 'pointer',
                boxShadow: isLocked || submitting ? 'none' : '0 4px 16px rgba(201,168,76,0.3)',
              }}
            >
              {submitting ? "Saving..." : existingPrediction ? "Save Update" : "Save Prediction"}
            </button>
          </div>

          {/* Message */}
          {message.text && (
            <div style={{
              marginTop: '16px',
              padding: '12px',
              borderRadius: '8px',
              background: message.type === "error" ? 'rgba(139,32,32,0.12)' : 'rgba(201,168,76,0.12)',
              border: `1px solid ${message.type === "error" ? 'rgba(139,32,32,0.28)' : 'rgba(201,168,76,0.28)'}`,
              color: message.type === "error" ? 'var(--g-rust-bright)' : 'var(--g-gold)',
              fontSize: '12px',
            }}>
              {message.text}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Scoring Rules */}
          <div style={{
            background: 'rgba(16,14,4,0.85)',
            border: '1px solid rgba(201,168,76,0.11)',
            borderRadius: '12px',
            padding: '16px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <Trophy size={14} style={{ color: 'var(--g-gold)' }} />
              <h3 style={{
                fontFamily: 'var(--font-body)',
                fontSize: '10px',
                fontWeight: 700,
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                color: 'var(--g-text)',
              }}>
                Scoring
              </h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', color: 'var(--g-text)' }}>Correct Outcome</span>
                <span style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: 'var(--g-cream)',
                  background: 'rgba(201,168,76,0.1)',
                  padding: '4px 10px',
                  borderRadius: '6px',
                }}>
                  2 pts
                </span>
              </div>
              <div style={{ height: 1, background: 'rgba(201,168,76,0.08)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', color: 'var(--g-text)' }}>Exact Score</span>
                <span style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: 'var(--g-gold)',
                  background: 'rgba(201,168,76,0.15)',
                  padding: '4px 10px',
                  borderRadius: '6px',
                }}>
                  10 pts
                </span>
              </div>
            </div>
          </div>

          {/* Updates */}
          {existingPrediction && (
            <div style={{
              background: 'rgba(16,14,4,0.85)',
              border: '1px solid rgba(201,168,76,0.11)',
              borderRadius: '12px',
              padding: '16px',
            }}>
              <h3 style={{
                fontFamily: 'var(--font-body)',
                fontSize: '10px',
                fontWeight: 700,
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                color: 'var(--g-text)',
                marginBottom: '12px',
              }}>
                Updates
              </h3>
              <p style={{
                fontSize: '11px',
                color: 'var(--g-muted)',
                marginBottom: '12px',
              }}>
                {remainingUpdates} of 3 remaining
              </p>
              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  disabled={!canUpdate}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    background: canUpdate ? 'rgba(201,168,76,0.08)' : 'rgba(0,0,0,0.3)',
                    border: `1px solid ${canUpdate ? 'rgba(201,168,76,0.15)' : 'rgba(201,168,76,0.06)'}`,
                    color: canUpdate ? 'var(--g-cream)' : 'var(--g-muted)',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: canUpdate ? 'pointer' : 'not-allowed',
                  }}
                >
                  {canUpdate ? "Edit Prediction" : "No updates left"}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
