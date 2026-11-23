import React, { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '../animations/gsap';
import { useReducedMotion } from '../animations/useReducedMotion';

const TRUST_ITEMS = [
  'Mobile-first',
  'Fast loading',
  'Clear fixed pricing',
  'Support after launch',
];

export const TrustStrip: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  useGSAP(
    () => {
      if (!containerRef.current || prefersReduced) return;
      const items = containerRef.current.querySelectorAll('.trust-item');

      gsap.set(items, { opacity: 0 });

      gsap.to(items, {
        opacity: 1,
        duration: 0.3,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 90%',
          once: true,
        },
      });
    },
    { scope: containerRef, dependencies: [prefersReduced] }
  );

  return (
    <section
      ref={containerRef}
      style={{
        borderTop: '1px solid var(--color-border)',
        borderBottom: '1px solid var(--color-border)',
        backgroundColor: 'var(--color-surface)',
        padding: '24px 0',
      }}
      aria-label="Core Engineering Specs"
    >
      <div className="container">
        <div
          className="trust-strip-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '16px',
            alignItems: 'center',
          }}
        >
          {TRUST_ITEMS.map((label, idx) => (
            <div
              key={idx}
              className={`trust-item trust-item-${idx}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                borderLeft: idx > 0 ? '1px solid var(--color-border)' : 'none',
                paddingLeft: idx > 0 ? '16px' : '0',
                paddingTop: '6px',
                paddingBottom: '6px',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '15px',
                  fontWeight: 600,
                  color: 'var(--color-text-primary)',
                  letterSpacing: '-0.01em',
                }}
              >
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 860px) {
          .trust-strip-grid {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 16px !important;
          }
          .trust-item {
            border-left: none !important;
            padding-left: 0 !important;
          }
          .trust-item-1, .trust-item-3 {
            border-left: 1px solid var(--color-border) !important;
            padding-left: 16px !important;
          }
        }
        @media (max-width: 480px) {
          .trust-strip-grid {
            grid-template-columns: 1fr 1fr !important;
            gap: 12px !important;
          }
          .trust-item span {
            font-size: 13px !important;
          }
        }
      `}</style>
    </section>
  );
};
