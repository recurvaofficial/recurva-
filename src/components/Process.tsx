import React from 'react';

interface Step {
  num: string;
  title: string;
  description: string;
  duration: string;
}

const PROCESS_STEPS: Step[] = [
  {
    num: '01',
    title: 'Discover',
    description: 'A short call to understand your goals and customers.',
    duration: '2–3 days',
  },
  {
    num: '02',
    title: 'Design',
    description: 'Layout and look, approved by you before we build.',
    duration: 'about 1 week',
  },
  {
    num: '03',
    title: 'Build',
    description: 'Development with regular progress updates.',
    duration: '2–4 weeks',
  },
  {
    num: '04',
    title: 'Launch & support',
    description: 'Go live, then ongoing care if you want it.',
    duration: 'ongoing',
  },
];

export const Process: React.FC = () => {
  return (
    <section
      id="process"
      className="section"
      style={{ backgroundColor: 'var(--color-midnight)', position: 'relative' }}
      aria-labelledby="process-heading"
    >
      <div className="container">
        {/* Section Header: Left-aligned with sheet index */}
        <div style={{ maxWidth: '640px', marginBottom: '56px' }}>
          <div className="section-index">
            <span className="index-num">02</span> / PROCESS
          </div>
          <h2 id="process-heading" style={{ marginBottom: '16px' }}>
            Four steps. No guessing<span style={{ color: 'var(--color-lavender)' }}>.</span>
          </h2>
          <p style={{ fontSize: '17px', color: 'var(--color-muted)' }}>
            We work collaboratively with regular milestones so you always know what is being built.
          </p>
        </div>

        {/* Technical Ruled Rows Layout with Duration Column */}
        <div
          style={{
            position: 'relative',
            borderTop: '1px solid var(--color-border)',
            borderBottom: '1px solid var(--color-border)',
            overflow: 'visible',
          }}
        >
          {PROCESS_STEPS.map((step, idx) => (
            <div
              key={step.num}
              style={{
                position: 'relative',
                display: 'grid',
                gridTemplateColumns: '80px 1.2fr 2fr 140px',
                alignItems: 'center',
                gap: '24px',
                padding: '32px 24px',
                borderBottom: idx < PROCESS_STEPS.length - 1 ? '1px solid var(--color-border)' : 'none',
                transition: 'background-color 0.2s ease',
                overflow: 'visible',
              }}
              className="process-ruled-row"
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-surface)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              {/* Step Registration Mark / Number */}
              <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '36px',
                    height: '36px',
                    backgroundColor: 'var(--color-deep-violet)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '50%',
                    fontFamily: 'var(--font-heading)',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: 'var(--color-text-primary)',
                    fontVariantNumeric: 'tabular-nums',
                    flexShrink: 0,
                  }}
                >
                  {step.num}
                </span>
              </div>

              {/* Step Title */}
              <div>
                <h3
                  style={{
                    fontSize: '20px',
                    fontWeight: 600,
                    margin: 0,
                    color: 'var(--color-text-primary)',
                  }}
                >
                  {step.title}
                </h3>
              </div>

              {/* Step Description */}
              <div>
                <p style={{ fontSize: '15px', lineHeight: '24px', color: 'var(--color-muted)', margin: 0 }}>
                  {step.description}
                </p>
              </div>

              {/* Step Duration Column (From blueprint timings) */}
              <div style={{ textAlign: 'right' }}>
                <span
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '12px',
                    letterSpacing: '0.04em',
                    color: 'var(--color-lavender)',
                    backgroundColor: 'var(--color-deep-violet)',
                    border: '1px solid var(--color-border)',
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-pill)',
                    fontVariantNumeric: 'tabular-nums',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {step.duration}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 1024px) and (min-width: 769px) {
          .process-ruled-row {
            grid-template-columns: 56px 1fr 1.4fr auto !important;
            gap: 16px !important;
            padding: 24px 16px !important;
          }
        }
        @media (max-width: 768px) {
          .process-ruled-row {
            grid-template-columns: 44px 1fr !important;
            gap: 12px 14px !important;
            padding: 20px 12px !important;
          }
          .process-ruled-row > div:nth-child(3) {
            grid-column: 2 / -1 !important;
          }
          .process-ruled-row > div:nth-child(4) {
            grid-column: 2 / -1 !important;
            text-align: left !important;
            margin-top: 4px !important;
          }
        }
      `}</style>
    </section>
  );
};
