'use client'

import { motion } from 'framer-motion'

// TodaysMatch component — enhanced with live badge and glow
export default function TodaysMatch() {
  return (
    <section
      id="live"
      className="reveal"
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        zIndex: 10,
        background: 'transparent',
      }}
    >
      <div
        style={{
          width: '100vw',
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 5vw',
        }}
      >
        <motion.div
          style={{
            width: '100%',
            maxWidth: 900,
            background: 'linear-gradient(135deg, var(--g-mid) 0%, var(--g-dark) 100%)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(201, 168, 76, 0.15)',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
          }}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          {/* Animated glow line */}
          <div className="glowLine" style={{ position: 'absolute', top: 0, left: 0, width: '100%' }} />
          {/* Progress bar */}
          <div style={{
            position: 'absolute', top: 0, left: 0, width: '100%', height: 2,
            background: 'rgba(193,127,36,0.15)',
          }}>
            <div style={{ height: '100%', width: '67%', background: 'var(--tungsten)' }} />
          </div>

          {/* Header row with enhanced live badge */}
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '24px 32px 16px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span
                className="liveBadge"
                style={{
                  background: 'var(--g-rust)', 
                  color: 'var(--chalk)',
                  padding: '4px 12px', 
                  fontFamily: 'var(--font-body)',
                  fontWeight: 600, 
                  fontSize: 11, 
                  textTransform: 'uppercase',
                  letterSpacing: '0.12em',
                  borderRadius: '3px',
                }}
              >
                <span className="liveDot"></span>
                LIVE
              </span>
              <span style={{
                fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 11,
                color: 'var(--g-text)', textTransform: 'uppercase', letterSpacing: '0.15em',
              }}>
                72nd Minute
              </span>
            </div>
            <span style={{
              fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 11,
              color: 'var(--g-gold)', textTransform: 'uppercase', letterSpacing: '0.2em',
            }}>
              Group Stage • Stadium One
            </span>
          </div>

          {/* Scoreboard with enhanced styling */}
          <motion.div 
            style={{
              display: 'flex', justifyContent: 'center', alignItems: 'center',
              gap: '6vw', padding: '24px 32px 32px',
            }}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            {/* Brazil */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 100, height: 64,
                background: 'var(--g-dark)', 
                border: '1px solid rgba(201, 168, 76, 0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                overflow: 'hidden',
              }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--g-gold)', opacity: 0.4 }}>🇧🇷</span>
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(16px, 1.8vw, 22px)', color: 'var(--chalk)' }}>
                BRAZIL
              </span>
            </div>

            {/* Score with glow */}
            <span style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(40px, 5vw, 72px)',
              color: 'var(--g-cream)',
              lineHeight: 1,
              textShadow: '0 0 30px rgba(201,168,76,0.3)',
            }}>
              2 – 1
            </span>

            {/* Argentina */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 100, height: 64,
                background: 'var(--g-dark)', 
                border: '1px solid rgba(201, 168, 76, 0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                overflow: 'hidden',
              }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--g-gold)', opacity: 0.4 }}>🇦🇷</span>
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(16px, 1.8vw, 22px)', color: 'var(--chalk)' }}>
                ARGENTINA
              </span>
            </div>
          </motion.div>

          {/* Bottom stats row */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
            borderTop: '1px solid rgba(201, 168, 76, 0.15)',
          }}>
            {[
              { label: 'Win Probability', value: '64%' },
              { label: 'Your Prediction', value: '3 – 1', highlight: true },
              { label: 'Global Trend', value: 'DRAW' },
            ].map((stat, i) => (
              <div
                key={stat.label}
                style={{
                  padding: '16px 24px',
                  textAlign: 'center',
                  borderRight: i < 2 ? '1px solid rgba(201, 168, 76, 0.1)' : 'none',
                  background: stat.highlight ? 'rgba(201,168,76,0.08)' : 'transparent',
                }}
              >
                <span style={{
                  display: 'block', fontFamily: 'var(--font-body)', fontWeight: 500,
                  fontSize: 10, color: 'var(--g-muted)', textTransform: 'uppercase',
                  letterSpacing: '0.1em', marginBottom: 6,
                }}>{stat.label}</span>
                <span style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(18px, 2vw, 28px)',
                  color: stat.highlight ? 'var(--g-gold)' : 'var(--g-cream)',
                }}>{stat.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
