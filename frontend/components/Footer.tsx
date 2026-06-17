'use client'

export default function Footer() {
  return (
    <footer
      style={{
        position: 'relative',
        zIndex: 10,
        width: '100%',
        padding: '6vh 5vw',
        background: 'rgba(11, 9, 7, 0.95)',
        backdropFilter: 'blur(12px)',
        borderTop: '0.5px solid rgba(193, 127, 36, 0.2)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '3vh',
      }}
    >
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(28px, 3.5vw, 42px)',
          color: 'var(--tungsten)',
          letterSpacing: '0.05em',
        }}
      >
        GOALYTICS
      </span>
      <div style={{ display: 'flex', gap: '4vw' }}>
        {['PRIVACY POLICY', 'TERMS OF SERVICE', 'CONTACT SUPPORT'].map((item) => (
          <a
            key={item}
            href="#"
            style={{
              fontFamily: 'var(--font-body)',
              fontWeight: 400,
              fontSize: 11,
              letterSpacing: '0.1em',
              color: 'var(--muted)',
              textDecoration: 'none',
              transition: 'color 0.2s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--tungsten)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--muted)')}
          >
            {item}
          </a>
        ))}
      </div>
      <p
        style={{
          fontFamily: 'var(--font-body)',
          fontWeight: 400,
          fontSize: 11,
          color: 'var(--muted)',
          marginTop: '1vh',
        }}
      >
        © 2026 GOALYTICS. THE THEATRE OF DATA.
      </p>
    </footer>
  )
}
