import React, { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '../animations/gsap';
import { useReducedMotion } from '../animations/useReducedMotion';

const VALUES = ['Precision', 'Reliability', 'Long-term growth'];

export const About: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const photoFrameRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  // Signature motion: subtle photo frame parallax
  useGSAP(
    () => {
      if (!containerRef.current || prefersReduced) return;

      if (photoFrameRef.current) {
        gsap.to(photoFrameRef.current, {
          y: -20,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    },
    { scope: containerRef, dependencies: [prefersReduced] }
  );

  return (
    <section
      id="about"
      ref={containerRef}
      className="section"
      style={{ backgroundColor: 'var(--color-midnight)', position: 'relative' }}
      aria-labelledby="about-heading"
    >
      <div className="container">
        {/* Registration Marks on Panel */}
        <div className="reg-mark tl" />
        <div className="reg-mark tr" />

        {/* Section Header: Left-aligned with sheet index */}
        <div style={{ maxWidth: '640px', marginBottom: '56px' }}>
          <div className="section-index">
            <span className="index-num">05</span> / ABOUT
          </div>
          <h2 id="about-heading" style={{ marginBottom: '16px' }}>
            Built for speed. Grounded in engineering<span style={{ color: 'var(--color-lavender)' }}>.</span>
          </h2>
        </div>

        {/* Sticky Two-Column / Asymmetric 5 / 7 Layout */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(280px, 1fr) minmax(360px, 1.4fr)',
            gap: '48px',
            alignItems: 'start',
          }}
          className="about-split-grid"
        >
          {/* Left Column: Plain photo frame with registration marks */}
          <div
            ref={photoFrameRef}
            className="card-surface about-founder-card"
            style={{
              position: 'relative',
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-cards)',
              padding: '28px',
            }}
          >
            <div className="reg-mark tl" />
            <div className="reg-mark tr" />
            <div className="reg-mark bl" />
            <div className="reg-mark br" />

            {/* Plain Photo Slot with Placeholder */}
            <div
              className="about-photo-slot"
              style={{
                width: '100%',
                aspectRatio: '4 / 5',
                backgroundColor: 'var(--color-midnight)',
                border: '1px dashed var(--color-border)',
                borderRadius: '12px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                padding: '20px',
                textAlign: 'center',
                marginBottom: '20px',
              }}
            >
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-lavender)" strokeWidth="1.5">
                <circle cx="12" cy="8" r="5" />
                <path d="M20 21a8 8 0 1 0-16 0" />
              </svg>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                [Founder Photo Slot]
              </span>
              <span style={{ fontSize: '11px', color: 'var(--color-muted)', fontVariantNumeric: 'tabular-nums' }}>
                Placeholder: 800x1000 portrait
              </span>
            </div>

            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '16px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: 'var(--color-text-primary)' }}>
                Muhammad Abdullah Rashid
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--color-lavender)', margin: '4px 0 0 0', fontVariantNumeric: 'tabular-nums' }}>
                Founder & Lead Engineer
              </p>
            </div>
          </div>

          {/* Right Column: First-person short personal paragraph placeholder & values */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            {/* Story with clearly marked placeholder */}
            <div
              style={{
                padding: '32px',
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-cards)',
                position: 'relative',
              }}
            >
              <div className="reg-mark tl" />
              <div className="reg-mark br" />

              <div
                style={{
                  fontSize: '11px',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: 'var(--color-lavender)',
                  fontWeight: 600,
                  marginBottom: '16px',
                }}
              >
                ENGINEER’S NOTE
              </div>

              {/* Clearly marked first-person personal paragraph placeholder */}
              <div
                style={{
                  border: '1px dashed var(--color-border)',
                  borderRadius: '8px',
                  padding: '20px',
                  backgroundColor: 'var(--color-midnight)',
                  marginBottom: '20px',
                }}
              >
                <div style={{ fontSize: '12px', color: 'var(--color-lavender)', fontWeight: 600, marginBottom: '6px' }}>
                  [Personal First-Person Bio Placeholder — Author to replace]:
                </div>
                <p style={{ fontSize: '15px', lineHeight: '24px', color: 'var(--color-text-primary)', margin: 0 }}>
                  “I founded recurva to bridge the gap between high-level architectural discipline and modern AI-assisted web velocity. We engineer clean, fast systems without agency excess.”
                </p>
              </div>

              <p style={{ fontSize: '15px', lineHeight: '24px', color: 'var(--color-muted)', margin: 0 }}>
                recurva is positioned as a software engineering partner. With no client portfolio yet, the site earns trust through clarity, a visible process, fixed prices and honest concept builds.
              </p>
            </div>

            {/* Three Value Chips */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              {VALUES.map((val) => (
                <div
                  key={val}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 18px',
                    backgroundColor: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: '13px',
                    fontWeight: 500,
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <span
                    style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--color-lavender)',
                    }}
                  />
                  <span>{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 860px) {
          .about-split-grid {
            grid-template-columns: 1fr !important;
            gap: 32px !important;
          }
        }
        @media (max-width: 600px) {
          .about-founder-card {
            padding: 20px 16px !important;
          }
          .about-photo-slot {
            aspect-ratio: 16 / 10 !important;
            max-height: 220px !important;
          }
        }
      `}</style>
    </section>
  );
};
