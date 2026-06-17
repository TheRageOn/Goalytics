// HowItWorks component

const STEPS = [
  {
    num: '01',
    title: 'The Analysis',
    body: 'Deep dive into real-time metrics, historical performance, and squad dynamics to inform your tactical forecast.',
  },
  {
    num: '02',
    title: 'The Lock-In',
    body: 'Commit your prediction before the anthem. Precision is rewarded; ambiguity is discarded by the algorithm.',
  },
  {
    num: '03',
    title: 'The Ascent',
    body: 'Scale the global leaderboard. Earn your place among the elite tactical minds in the Theatre of Data.',
  },
]

export default function HowItWorks() {
  return (
    <section
      id="mechanism"
      className="reveal"
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        zIndex: 10,
      }}
    >
      <div
        style={{
          width: '100vw',
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '0 5vw',
          background: 'rgba(10, 9, 6, 0.6)',
          backdropFilter: 'blur(10px)',
        }}
      >
        {/* Section label */}
        <span style={{
          fontFamily: 'var(--font-body)',
          fontWeight: 500,
          fontSize: 11,
          color: 'var(--tungsten)',
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          marginBottom: '4vh',
        }}>
          HOW IT WORKS
        </span>

        {/* 3-column grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '4vw',
        }}>
          {STEPS.map((step) => (
            <div
              key={step.num}
              style={{
                position: 'relative',
                overflow: 'hidden',
                padding: '3vh 0',
              }}
            >
              {/* Giant ghost number */}
              <span
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  fontFamily: 'var(--font-display)',
                  fontSize: 160,
                  color: '#EDE8DF',
                  opacity: 0.04,
                  zIndex: 0,
                  pointerEvents: 'none',
                  lineHeight: 1,
                }}
              >
                {step.num}
              </span>

              {/* Content */}
              <div style={{ position: 'relative', zIndex: 1 }}>
                <span style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(36px, 4vw, 56px)',
                  color: 'var(--tungsten)',
                  display: 'block',
                  marginBottom: '2vh',
                  lineHeight: 1,
                }}>
                  {step.num}
                </span>
                <h2 style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(20px, 2vw, 30px)',
                  color: 'var(--chalk)',
                  textTransform: 'uppercase',
                  marginBottom: '1.5vh',
                  fontWeight: 400,
                }}>
                  {step.title}
                </h2>
                <p style={{
                  fontFamily: 'var(--font-body)',
                  fontWeight: 300,
                  fontSize: 'clamp(13px, 1vw, 16px)',
                  color: 'var(--muted)',
                  lineHeight: 1.7,
                }}>
                  {step.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
