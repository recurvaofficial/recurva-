import React, { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '../animations/gsap';
import { useReducedMotion } from '../animations/useReducedMotion';

interface ConceptProject {
  id: string;
  title: string;
  subtitle: string;
  problem: string;
  tools: string[];
  metrics: string;
  isPlaceholderScreenshot: boolean;
}

const PROJECTS: ConceptProject[] = [
  {
    id: 'restaurant-booking',
    title: 'Restaurant booking site',
    subtitle: 'High-speed reservation flow for busy urban dining venues.',
    problem: 'Eliminated manual phone reservation bottlenecks with an instant, live table availability and deposit flow.',
    tools: ['Vite', 'React', 'GSAP', 'Supabase'],
    metrics: '<0.4s load time · 100 Lighthouse performance',
    isPlaceholderScreenshot: true,
  },
  {
    id: 'clinic-landing',
    title: 'Clinic landing page',
    subtitle: 'Frictionless patient onboarding & doctor scheduling.',
    problem: 'Streamlined multi-step doctor consultation booking with zero cognitive friction on mobile screens.',
    tools: ['React', 'TypeScript', 'Tailwind', 'Formspree'],
    metrics: '3.2x higher consultation completions on mobile',
    isPlaceholderScreenshot: true,
  },
  {
    id: 'business-dashboard',
    title: 'Small business dashboard',
    subtitle: 'Consolidated revenue, pipeline and inventory tracking.',
    problem: 'Replaced messy spreadsheet chaos with a unified, real-time operating picture for local founders.',
    tools: ['React', 'CSS Variables', 'Chart Engine', 'Vite'],
    metrics: 'Real-time telemetry without external database cost',
    isPlaceholderScreenshot: true,
  },
];

export const Work: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  // Signature motion: subtle translateY parallax inside browser frame as card passes viewport center
  useGSAP(
    () => {
      if (!containerRef.current || prefersReduced) return;
      const screens = containerRef.current.querySelectorAll('.concept-screen-inner');

      screens.forEach((screen) => {
        gsap.to(screen, {
          y: -24,
          ease: 'none',
          scrollTrigger: {
            trigger: screen.closest('.concept-card'),
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      });
    },
    { scope: containerRef, dependencies: [prefersReduced] }
  );

  return (
    <section
      id="work"
      ref={containerRef}
      className="section"
      style={{ backgroundColor: 'var(--color-midnight)', position: 'relative' }}
      aria-labelledby="work-heading"
    >
      <div className="container">
        {/* Registration Marks on Panel */}
        <div className="reg-mark tl" />
        <div className="reg-mark tr" />

        {/* Section Header: Left-aligned with sheet index */}
        <div style={{ maxWidth: '640px', marginBottom: '56px' }}>
          <div className="section-index">
            <span className="index-num">04</span> / WORK
          </div>
          <h2 id="work-heading" style={{ marginBottom: '16px' }}>
            Concept builds & prototypes<span style={{ color: 'var(--color-lavender)' }}>.</span>
          </h2>
          <p style={{ fontSize: '17px', color: 'var(--color-muted)' }}>
            Real production-grade architectures built to demonstrate capability, responsive design, and performance.
          </p>
        </div>

        {/* Asymmetric Bento / Offset Cards Layout (Breaks symmetry with staggered 32px offsets) */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '48px',
          }}
        >
          {PROJECTS.map((proj, idx) => {
            const isEven = idx % 2 === 0;

            return (
              <div
                key={proj.id}
                className="concept-card card-surface"
                style={{
                  position: 'relative',
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-cards)',
                  padding: '32px',
                  display: 'grid',
                  gridTemplateColumns: isEven ? '1.2fr 1fr' : '1fr 1.2fr',
                  gap: '36px',
                  alignItems: 'center',
                  marginLeft: isEven ? '0' : 'max(0px, 32px)',
                  marginRight: isEven ? 'max(0px, 32px)' : '0',
                }}
              >
                {/* Registration Marks on Cards */}
                <div className="reg-mark tl" />
                <div className="reg-mark br" />

                {/* Left/Right Text Details */}
                <div style={{ order: isEven ? 1 : 2 }} className="concept-card-text">
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '11px',
                      fontFamily: 'var(--font-body)',
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      color: 'var(--color-lavender)',
                      fontWeight: 600,
                      marginBottom: '8px',
                    }}
                  >
                    <span>CONCEPT BUILD · 0{idx + 1}</span>
                  </div>

                  <h3 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '8px' }}>
                    {proj.title}
                  </h3>

                  <p style={{ fontSize: '14px', lineHeight: '22px', color: 'var(--color-muted)', marginBottom: '16px' }}>
                    {proj.subtitle}
                  </p>

                  <p style={{ fontSize: '14px', lineHeight: '22px', color: 'var(--color-text-primary)', marginBottom: '24px' }}>
                    {proj.problem}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
                    {proj.tools.map((t) => (
                      <span
                        key={t}
                        style={{
                          fontSize: '11px',
                          padding: '3px 10px',
                          borderRadius: 'var(--radius-pill)',
                          backgroundColor: 'var(--color-deep-violet)',
                          color: 'var(--color-muted)',
                          border: '1px solid var(--color-border)',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <div
                    style={{
                      fontSize: '12px',
                      color: 'var(--color-lavender)',
                      borderTop: '1px solid var(--color-border)',
                      paddingTop: '14px',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {proj.metrics}
                  </div>
                </div>

                {/* Browser Frame with clearly marked concept screenshot placeholder */}
                <div
                  className="concept-card-screen"
                  style={{
                    order: isEven ? 2 : 1,
                    backgroundColor: 'var(--color-midnight)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '12px',
                    overflow: 'hidden',
                  }}
                >
                  {/* Browser Chrome Header */}
                  <div
                    style={{
                      backgroundColor: 'var(--color-deep-violet)',
                      borderBottom: '1px solid var(--color-border)',
                      padding: '8px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--color-border)' }} />
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--color-border)' }} />
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--color-border)' }} />
                    <span
                      style={{
                        marginLeft: '8px',
                        fontSize: '10px',
                        color: 'var(--color-muted)',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      recurva://concept/{proj.id}
                    </span>
                  </div>

                  {/* Screenshot Slot / Plain Frame with real concept build placeholder */}
                  <div
                    style={{
                      height: '220px',
                      position: 'relative',
                      overflow: 'hidden',
                      padding: '20px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      alignItems: 'center',
                      textAlign: 'center',
                    }}
                  >
                    <div
                      className="concept-screen-inner"
                      style={{
                        width: '100%',
                        height: '100%',
                        border: '1px dashed var(--color-border)',
                        borderRadius: '8px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        backgroundColor: 'var(--color-surface)',
                        padding: '16px',
                      }}
                    >
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-lavender)" strokeWidth="1.5">
                        <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <path d="m21 15-5-5L5 21" />
                      </svg>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                        [Screenshot Placeholder: {proj.title}]
                      </span>
                      <span style={{ fontSize: '11px', color: 'var(--color-muted)', fontVariantNumeric: 'tabular-nums' }}>
                        Replace with 1200x800 production preview image
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @media (max-width: 860px) {
          .concept-card {
            grid-template-columns: 1fr !important;
            gap: 24px !important;
            padding: 24px 18px !important;
            margin-left: 0 !important;
            margin-right: 0 !important;
          }
          .concept-card-text {
            order: 1 !important;
          }
          .concept-card-screen {
            order: 2 !important;
          }
        }
      `}</style>
    </section>
  );
};
