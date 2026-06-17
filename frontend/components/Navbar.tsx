'use client'

import Link from 'next/link'

export default function Navbar() {
  return (
    <nav
      className="pointer-all"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        zIndex: 9999,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '2vh 5vw',
        background: 'rgba(10, 9, 6, 0.8)',
        backdropFilter: 'blur(12px)',
        borderBottom: '0.5px solid rgba(193, 127, 36, 0.2)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '3vw' }}>
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(20px, 2.2vw, 28px)',
            letterSpacing: '0.1em',
            color: 'var(--tungsten)',
          }}
        >
          GOALYTICS
        </span>
        <div
          className="hidden md:flex"
          style={{ display: 'flex', gap: '2vw', marginLeft: '1vw' }}
        >
          <a
            href="#mechanism"
            style={{
              fontFamily: 'var(--font-body)',
              fontWeight: 500,
              fontSize: 11,
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: 'var(--tungsten)',
              textDecoration: 'none',
              borderBottom: '1.5px solid var(--tungsten)',
              paddingBottom: 2,
            }}
          >
            HOW IT WORKS
          </a>
          <a
            href="#live"
            style={{
              fontFamily: 'var(--font-body)',
              fontWeight: 500,
              fontSize: 11,
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: 'var(--muted)',
              textDecoration: 'none',
              paddingBottom: 2,
              transition: 'color 0.2s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--chalk)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--muted)')}
          >
            TODAY&apos;S MATCH
          </a>
          <a
            href="#leaderboard"
            style={{
              fontFamily: 'var(--font-body)',
              fontWeight: 500,
              fontSize: 11,
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: 'var(--muted)',
              textDecoration: 'none',
              paddingBottom: 2,
              transition: 'color 0.2s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--chalk)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--muted)')}
          >
            LEADERBOARD
          </a>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '2vw' }}>
        <Link
          href="/login"
          style={{
            fontFamily: 'var(--font-body)',
            fontWeight: 500,
            fontSize: 11,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: 'var(--muted)',
            textDecoration: 'none',
            transition: 'color 0.2s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--chalk)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--muted)')}
        >
          SIGN IN
        </Link>
        <Link
          href="/signup"
          style={{
            background: 'var(--tungsten)',
            color: 'var(--bg)',
            fontFamily: 'var(--font-display)',
            fontSize: 12,
            letterSpacing: '0.15em',
            padding: '10px 20px',
            textDecoration: 'none',
            transition: 'transform 0.1s ease, background-color 0.2s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--chalk)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--tungsten)')}
        >
          START PREDICTING — FREE
        </Link>
      </div>
    </nav>
  )
}
