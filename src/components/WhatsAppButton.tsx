import React, { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger } from '../animations/gsap';
import { useReducedMotion } from '../animations/useReducedMotion';

export const WhatsAppButton: React.FC = () => {
  const btnRef = useRef<HTMLAnchorElement>(null);
  const prefersReduced = useReducedMotion();

  useGSAP(
    () => {
      if (!btnRef.current) return;

      if (prefersReduced) {
        gsap.set(btnRef.current, { opacity: 1, scale: 1 });
        return;
      }

      // Hidden at the top
      gsap.set(btnRef.current, {
        opacity: 0,
        scale: 0.9,
        pointerEvents: 'none',
      });

      // Fades and scales in (0.9 to 1, 200ms) once the hero leaves the viewport
      ScrollTrigger.create({
        trigger: '#hero',
        start: 'bottom top+=100',
        onEnter: () => {
          gsap.to(btnRef.current, {
            opacity: 1,
            scale: 1,
            duration: 0.2, // 200ms
            ease: 'power2.out',
            pointerEvents: 'auto',
          });
        },
        onLeaveBack: () => {
          gsap.to(btnRef.current, {
            opacity: 0,
            scale: 0.9,
            duration: 0.2, // 200ms
            ease: 'power2.in',
            pointerEvents: 'none',
          });
        },
      });
    },
    { scope: btnRef, dependencies: [prefersReduced] }
  );

  return (
    <>
      <a
        ref={btnRef}
        href="https://wa.me/923335558888?text=Hi%20recurva,%20I'd%20like%20to%20discuss%20a%20project!"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
        className="whatsapp-floating-btn"
        style={{
          position: 'fixed',
          bottom: '32px',
          right: '32px',
          zIndex: 900,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '10px',
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-lavender)',
          borderRadius: '9999px',
          padding: '12px 20px',
          color: 'var(--color-text-primary)',
          textDecoration: 'none',
          fontFamily: 'var(--font-body)',
          fontSize: '14px',
          fontWeight: 500,
          cursor: 'pointer',
          boxShadow: 'none', // Strict rule: no shadows
        }}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--color-lavender)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
        <span className="whatsapp-btn-text">Chat on WhatsApp</span>
      </a>

      <style>{`
        @media (max-width: 600px) {
          .whatsapp-floating-btn {
            bottom: 20px !important;
            right: 16px !important;
            padding: 10px 14px !important;
            font-size: 13px !important;
          }
        }
      `}</style>
    </>
  );
};
