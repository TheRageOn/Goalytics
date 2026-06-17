'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { useCountUp } from '@/hooks/useCountUp'

export default function HeroSection() {
  const [entered, setEntered] = useState(false)
  const [inView, setInView] = useState(false)

  // Hero entrance trigger
  useEffect(() => {
    const timer = setTimeout(() => {
      setEntered(true)
      setInView(true)
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  // Count-up animations
  const matches = useCountUp({ end: 104, duration: 1200, enabled: inView })
  const nations = useCountUp({ end: 48, duration: 1400, enabled: inView })
  const cities = useCountUp({ end: 16, duration: 1000, enabled: inView })

  return (
    <section
      id="hero"
      className="reveal"
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        zIndex: 10,
      }}
    >
      {/* ── LEFT COLUMN (65vw) ──────────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '65vw',
          height: '100vh',
          padding: '0 0 0 5vw',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          background: 'rgba(10, 9, 6, 0.5)',
          backdropFilter: 'blur(8px)',
        }}
      >
        {/* Eyebrow */}
        <span
          className={`heroSub ${entered ? 'visible' : ''}`}
          style={{
            fontFamily: 'var(--font-body)',
            fontWeight: 500,
            fontSize: '11px',
            color: 'var(--tungsten)',
            letterSpacing: '0.15em',
            marginBottom: '2vh',
            display: 'block',
          }}
        >
          GLOBAL PREDICTION LEAGUE // VOL 01
        </span>

        {/* Headline */}
        <motion.h1 
          style={{ lineHeight: 0.92, margin: 0 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <span
            className={`heroLine ${entered ? 'visible' : ''}`}
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(60px, 9vw, 130px)',
              color: 'var(--chalk)',
              display: 'block',
            }}
          >
            PREDICT
          </span>
          <span
            className={`heroOutline heroOutlineText ${entered ? 'visible' : ''}`}
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(60px, 9vw, 130px)',
              display: 'block',
              WebkitTextStroke: '2px var(--g-gold)',
            }}
          >
            THE SPECTACLE
          </span>
        </motion.h1>

        {/* Tactical passing network SVG with path draw animation */}
        <motion.div
          className={`heroSub ${entered ? 'visible' : ''}`}
          style={{
            width: '100%',
            height: '28vh',
            marginTop: '3vh',
            position: 'relative',
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <svg
            viewBox="0 0 600 200"
            preserveAspectRatio="xMidYMid meet"
            style={{ width: '100%', height: '100%' }}
          >
            {/* Halfway line */}
            <line x1="300" y1="0" x2="300" y2="200" stroke="var(--g-text)" strokeWidth="0.5" opacity="0.15" />
            {/* Centre circle */}
            <circle cx="300" cy="100" r="40" fill="none" stroke="var(--g-text)" strokeWidth="0.5" opacity="0.15" />
            {/* Centre dot */}
            <circle cx="300" cy="100" r="2" fill="var(--g-text)" opacity="0.3" />
            {/* Grid overlay */}
            {[100, 200, 400, 500].map(x => (
              <line key={x} x1={x} y1="0" x2={x} y2="200" stroke="var(--g-text)" strokeWidth="0.3" opacity="0.05" />
            ))}
            {[67, 133].map(y => (
              <line key={y} x1="0" y1={y} x2="600" y2={y} stroke="var(--g-text)" strokeWidth="0.3" opacity="0.05" />
            ))}

            {/* Animated pass paths */}
            <motion.path
              d="M 60,150 Q 180,40 320,100 T 540,75"
              fill="none"
              stroke="var(--g-gold)"
              strokeWidth="1.5"
              strokeDasharray="6,4"
              opacity="0.5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2, ease: 'easeInOut', delay: 0.3 }}
            />
            <motion.path
              d="M 130,70 Q 270,170 420,55"
              fill="none"
              stroke="var(--g-cream)"
              strokeWidth="1"
              strokeDasharray="4,4"
              opacity="0.25"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.8, ease: 'easeInOut', delay: 0.5 }}
            />
            
            {/* Animated dots */}
            {[
              { cx: 60, cy: 150, delay: 0.4 },
              { cx: 320, cy: 100, delay: 0.9 },
              { cx: 540, cy: 75, delay: 1.4 },
            ].map((dot, i) => (
              <motion.circle
                key={i}
                cx={dot.cx}
                cy={dot.cy}
                r="4"
                fill="var(--g-gold)"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3, delay: dot.delay }}
              />
            ))}
          </svg>

          {/* Player nodes */}
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            {/* DM */}
            <div style={{ position: 'absolute', left: '10%', top: '65%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{
                width: 20, height: 20, borderRadius: '50%',
                border: '1px solid var(--g-gold)', background: 'var(--bg)',
                color: 'var(--g-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 8, fontWeight: 700, fontFamily: 'var(--font-body)',
              }}>DM</span>
              <span style={{ marginTop: 3, fontSize: 8, color: 'var(--g-text)', fontFamily: 'var(--font-body)', fontWeight: 700, opacity: 0.8 }}>
                P. HØJBJERG
              </span>
            </div>
            {/* AM */}
            <div style={{ position: 'absolute', left: '45%', top: '25%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{
                width: 20, height: 20, borderRadius: '50%',
                border: '1px solid var(--chalk)', background: 'var(--bg)',
                color: 'var(--chalk)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 8, fontWeight: 700, fontFamily: 'var(--font-body)',
              }}>AM</span>
              <span style={{ marginTop: 3, fontSize: 8, color: 'var(--chalk)', fontFamily: 'var(--font-body)', fontWeight: 700, opacity: 0.8 }}>
                J. MUSIALA
              </span>
            </div>
            {/* CF */}
            <div style={{ position: 'absolute', left: '80%', top: '18%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{
                width: 20, height: 20, borderRadius: '50%',
                border: '1px solid var(--g-gold)', background: 'var(--bg)',
                color: 'var(--g-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 8, fontWeight: 700, fontFamily: 'var(--font-body)',
              }}>CF</span>
              <span style={{ marginTop: 3, fontSize: 8, color: 'var(--g-text)', fontFamily: 'var(--font-body)', fontWeight: 700, opacity: 0.8 }}>
                H. KANE
              </span>
            </div>
          </div>

          {/* Watermark */}
          <span style={{
            position: 'absolute', bottom: 4, right: 8,
            fontSize: 9, color: 'var(--g-text)', opacity: 0.3,
            fontFamily: 'var(--font-body)', fontWeight: 700,
            letterSpacing: '0.15em', textTransform: 'uppercase',
          }}>
            Tactical Sequence // Passing Network
          </span>
        </motion.div>

        {/* Bottom row — CTA + text */}
        <div
          className={`heroSub ${entered ? 'visible' : ''}`}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '3vw',
            marginTop: '4vh',
          }}
        >
          <Link
            href="/signup"
            className="pointer-all"
            style={{
              background: 'var(--tungsten)',
              color: 'var(--bg)',
              fontFamily: 'var(--font-display)',
              fontSize: 16,
              letterSpacing: '0.2em',
              padding: '0 32px',
              height: 52,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 0,
              border: 'none',
              textDecoration: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            ENTER THE ARENA
          </Link>
          <span style={{
            fontFamily: 'var(--font-body)',
            fontWeight: 300,
            fontSize: 15,
            color: 'var(--muted)',
            lineHeight: 1.7,
            maxWidth: 260,
          }}>
            The world&apos;s most advanced tactical prediction platform for the 2026 World Cup cycle.
          </span>
        </div>
      </div>

      {/* ── RIGHT COLUMN (30vw) ─────────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          top: '10vh',
          right: 0,
          width: '30vw',
          height: 'calc(100vh - 10vh)',
          padding: '3vh 3vw',
          display: 'flex',
          flexDirection: 'column',
          gap: '2vh',
          borderLeft: '0.5px solid rgba(255,255,255,0.06)',
          background: 'rgba(10, 9, 6, 0.7)',
          backdropFilter: 'blur(12px)',
        }}
      >
        {/* Score card */}
        <div style={{ flexShrink: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span
              className="liveBadge"
              style={{
                background: 'var(--live)',
                color: 'var(--chalk)',
                padding: '3px 10px',
                fontFamily: 'var(--font-body)',
                fontWeight: 500,
                fontSize: 10,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
              }}
            >
              Live Now
            </span>
            <span style={{
              fontFamily: 'var(--font-body)',
              fontWeight: 500,
              fontSize: 10,
              color: 'var(--muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
            }}>
              Group A
            </span>
          </div>

          {/* Teams & scores */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(18px, 2vw, 28px)', color: 'var(--chalk)' }}>BRA</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(18px, 2vw, 28px)', color: 'var(--chalk)' }}>ARG</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, textAlign: 'right' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(18px, 2vw, 28px)', color: 'var(--tungsten)' }}>2</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(18px, 2vw, 28px)', color: 'var(--tungsten)' }}>1</span>
            </div>
          </div>

          {/* Next kickoff */}
          <div style={{ marginTop: '2vh' }}>
            <span style={{
              fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 10,
              color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em',
              display: 'block', marginBottom: 4,
            }}>Next Kickoff</span>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(16px, 1.8vw, 24px)', color: 'var(--chalk)' }}>
              14:00 UTC
            </span>
          </div>
        </div>

        {/* Stats — pulled up tight with count-up animation */}
        <motion.div 
          style={{ marginTop: '4vh', display: 'flex', flexDirection: 'column', gap: '3vh' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
        >
          {[
            { value: matches, label: 'MATCHES' },
            { value: nations, label: 'NATIONS' },
            { value: cities, label: 'CITIES' },
          ].map((stat, index) => (
            <motion.div 
              key={stat.label} 
              style={{ display: 'flex', flexDirection: 'column' }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1 + index * 0.1, duration: 0.5 }}
            >
              <span style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(36px, 4vw, 64px)',
                color: 'var(--g-gold)',
                lineHeight: 1,
              }}>{stat.value}</span>
              <span style={{
                fontFamily: 'var(--font-body)',
                fontWeight: 400,
                fontSize: 11,
                color: 'var(--muted)',
                letterSpacing: '0.1em',
                marginTop: 2,
              }}>{stat.label}</span>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
