'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

const ROWS = [
  { rank: '01', name: 'MARCUS_V91',  accuracy: 92, score: '12,450' },
  { rank: '02', name: 'TACTICAL_JM', accuracy: 88, score: '11,920' },
  { rank: '03', name: 'GOALKING99',   accuracy: 84, score: '10,105' },
  { rank: '04', name: 'PELE_REBORN',  accuracy: 79, score: '9,440' },
  { rank: '05', name: 'STATISTICK',   accuracy: 72, score: '8,900' },
]

export default function Leaderboard() {
  const sectionRef = useRef<HTMLDivElement>(null)

  // Stagger-in via IntersectionObserver
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const rows = section.querySelectorAll('.leaderRow')
            rows.forEach((row, i) => {
              setTimeout(() => { row.classList.add('visible') }, i * 70)
            })
            observer.disconnect()
          }
        })
      },
      { threshold: 0.2 }
    )

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      id="leaderboard"
      className="reveal"
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        zIndex: 10,
      }}
    >
      <div
        ref={sectionRef}
        style={{
          width: '100vw',
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '0 5vw',
          pointerEvents: 'all',
          background: 'rgba(10, 9, 6, 0.6)',
          backdropFilter: 'blur(10px)',
        }}
      >
        {/* Header */}
        <motion.div 
          style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
            paddingBottom: '2vh', marginBottom: '2vh',
            borderBottom: '1px solid rgba(201, 168, 76, 0.15)',
          }}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(28px, 3.5vw, 48px)',
            color: 'var(--chalk)',
            textTransform: 'uppercase',
            margin: 0, lineHeight: 1,
          }}>
            ELITE RANKINGS
          </h2>
          <span style={{
            fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 11,
            color: 'var(--g-text)', textTransform: 'uppercase', letterSpacing: '0.15em',
          }}>
            GLOBAL SEASON 01
          </span>
        </motion.div>

        {/* Table */}
        <div style={{ width: '100%', maxWidth: 900 }}>
          {/* Column headers */}
          <div style={{
            display: 'grid', gridTemplateColumns: '60px 1fr 1fr 120px',
            alignItems: 'center', padding: '8px 16px',
            borderBottom: '1px solid rgba(201, 168, 76, 0.1)',
          }}>
            <span style={{ fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 10, color: 'var(--g-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>POS</span>
            <span style={{ fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 10, color: 'var(--g-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>PREDICTOR</span>
            <span style={{ fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 10, color: 'var(--g-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>ACCURACY INDEX</span>
            <span style={{ fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 10, color: 'var(--g-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', textAlign: 'right' }}>SCORE</span>
          </div>

          {/* Data rows with stagger animation */}
          {ROWS.map((row, index) => (
            <motion.div
              key={row.rank}
              className="leaderRow pointer-all"
              style={{
                display: 'grid',
                gridTemplateColumns: '60px 1fr 1fr 120px',
                alignItems: 'center',
                padding: '14px 16px',
                borderBottom: '1px solid rgba(201, 168, 76, 0.06)',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
              }}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: index * 0.07 }}
              viewport={{ once: true }}
              whileHover={{ x: 8 }}
            >
              <span style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(16px, 1.5vw, 22px)',
                color: row.rank === '01' ? 'var(--g-gold)' : 'var(--g-gold-dim)',
              }}>
                {row.rank}
              </span>
              <span style={{
                fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 13,
                color: 'var(--chalk)', textTransform: 'uppercase', letterSpacing: '0.05em',
              }}>
                {row.name}
              </span>
              {/* Accuracy bar */}
              <div style={{ height: 3, background: 'var(--g-mid)', overflow: 'hidden', marginRight: '2vw', borderRadius: '2px' }}>
                <motion.div 
                  style={{ 
                    height: '100%', 
                    background: 'var(--g-gold)',
                  }}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${row.accuracy}%` }}
                  transition={{ duration: 0.8, delay: 0.3 + index * 0.07 }}
                  viewport={{ once: true }}
                />
              </div>
              <span style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(16px, 1.5vw, 22px)',
                color: 'var(--g-cream)',
                textAlign: 'right',
              }}>
                {row.score}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
