import React, { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '../animations/gsap';
import { useTheme } from '../context/ThemeContext';
import { useSmoothScroll } from '../animations/SmoothScroll';
import { useReducedMotion } from '../animations/useReducedMotion';
import { GlassBackground } from './GlassBackground';

export const Hero: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const shaderWrapperRef = useRef<HTMLDivElement>(null);
  const scrimOverlayRef = useRef<HTMLDivElement>(null);

  const labelRef = useRef<HTMLSpanElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const subtextRef = useRef<HTMLParagraphElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);

  const { theme } = useTheme();
  const { scrollTo } = useSmoothScroll();
  const prefersReduced = useReducedMotion();

  // Load and Scroll animations
  useGSAP(
    () => {
      if (!containerRef.current) return;

      if (prefersReduced) {
        gsap.set([labelRef.current, line1Ref.current, subtextRef.current, buttonsRef.current], {
          opacity: 1,
          y: 0,
        });
        return;
      }

      // 1. Initial State: Line mask movement from translateY(100%) to 0
      gsap.set(labelRef.current, { opacity: 0, y: 16 });
      if (line1Ref.current) gsap.set(line1Ref.current, { y: '100%' });
      gsap.set(subtextRef.current, { opacity: 0, y: 16 });
      gsap.set(buttonsRef.current, { opacity: 0, y: 16 });

      // 2. Load sequence animation
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.to(labelRef.current, { opacity: 1, y: 0, duration: 0.4 })
        .to(line1Ref.current, { y: '0%', duration: 0.5 }, '-=0.2')
        .to(subtextRef.current, { opacity: 1, y: 0, duration: 0.4 }, '-=0.2')
        .to(buttonsRef.current, { opacity: 1, y: 0, duration: 0.4 }, '-=0.2');

      // 3. Scroll Scrub: Content moves up 80px and fades to 0; shader scales 1 -> 1.08; scrim rises 55% -> 100%
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });

      if (contentRef.current) {
        scrollTl.to(contentRef.current, {
          y: -80,
          opacity: 0,
          ease: 'none',
        }, 0);
      }

      if (shaderWrapperRef.current) {
        scrollTl.to(shaderWrapperRef.current, {
          scale: 1.08,
          ease: 'none',
        }, 0);
      }

      if (scrimOverlayRef.current) {
        scrollTl.to(scrimOverlayRef.current, {
          opacity: 1,
          ease: 'none',
        }, 0);
      }
    },
    { scope: containerRef, dependencies: [prefersReduced] }
  );

  return (
    <section
      id="hero"
      ref={containerRef}
      style={{
        position: 'relative',
        minHeight: '100svh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        padding: '120px 24px 80px 24px',
        backgroundColor: 'var(--color-midnight)',
      }}
      className="hero-section-root"
      aria-label="recurva hero introduction"
    >
      {/* 
        Full-bleed Glass Shader Background (Swirl + ChromaFlow + FlutedGlass)
        Inset 0, width 100%, height 100%, zIndex 0
      */}
      <div
        ref={shaderWrapperRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          zIndex: 0,
          transformOrigin: 'center center',
          pointerEvents: 'none',
        }}
      >
        <GlassBackground theme={theme} />
        {/* Dynamic scroll scrim that rises to 100% Midnight on scroll */}
        <div
          ref={scrimOverlayRef}
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: theme === 'dark' ? '#0B0720' : '#FAF7FF',
            opacity: 0,
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Centred Hero Content (z-index 2) */}
      <div
        ref={contentRef}
        className="container hero-content"
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          maxWidth: '1020px',
          margin: '0 auto',
        }}
      >
        {/* Label: SOFTWARE ENGINEERING PARTNER */}
        <span
          ref={labelRef}
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '12px',
            lineHeight: '16px',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            fontWeight: 500,
            color: 'var(--color-lavender)',
            marginBottom: '20px',
            display: 'block',
          }}
        >
          SOFTWARE ENGINEERING PARTNER
        </span>

        {/* 
          Headline with line mask: overflow-hidden wrapper, reveals on load
          Padding ensures ascenders and descenders are never clipped
        */}
        <h1
          id="hero-heading"
          style={{
            marginBottom: '24px',
            maxWidth: '100%',
            lineHeight: 1.18,
          }}
        >
          <span
            className="hero-headline-wrapper"
            style={{
              display: 'inline-block',
              overflow: 'hidden',
              verticalAlign: 'top',
              paddingTop: '8px',
              paddingBottom: '18px',
              marginTop: '-8px',
              marginBottom: '-18px',
            }}
          >
            <span
              ref={line1Ref}
              className="hero-headline-text"
              style={{
                display: 'inline-block',
                whiteSpace: 'nowrap',
                lineHeight: 1.18,
              }}
            >
              Engineer what’s next<span style={{ color: 'var(--color-lavender)' }}>.</span>
            </span>
          </span>
        </h1>

        {/* Subtext: High contrast against shader in both dark and light themes */}
        <p
          ref={subtextRef}
          className="hero-subtext"
          style={{
            fontSize: 'clamp(15px, 2vw, 18px)',
            lineHeight: '28px',
            color: 'var(--color-muted)',
            maxWidth: '56ch',
            marginBottom: '40px',
            fontWeight: 450,
          }}
        >
          We build fast, modern websites and web tools for growing businesses.
        </p>

        {/* Magnetic Buttons on Desktop / Full-width on Mobile */}
        <div
          ref={buttonsRef}
          className="hero-buttons-group"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '16px',
            justifyContent: 'center',
            width: '100%',
          }}
        >
          <a
            href="#final-cta"
            onClick={(e) => {
              e.preventDefault();
              scrollTo('#final-cta');
            }}
            className="btn-primary magnetic-btn"
          >
            Start a project
          </a>
          <a
            href="#process"
            onClick={(e) => {
              e.preventDefault();
              scrollTo('#process');
            }}
            className="btn-secondary"
          >
            See our approach
          </a>
        </div>
      </div>

      <style>{`
        @media (max-width: 680px) {
          .hero-section-root {
            padding: 100px 16px 60px 16px !important;
          }
          .hero-headline-wrapper {
            overflow: visible !important;
            padding-bottom: 4px !important;
            margin-bottom: 0 !important;
          }
          .hero-headline-text {
            white-space: normal !important;
          }
          .hero-subtext {
            margin-bottom: 28px !important;
          }
          .hero-buttons-group {
            flex-direction: column !important;
            gap: 12px !important;
            width: 100% !important;
          }
          .hero-buttons-group .btn-primary,
          .hero-buttons-group .btn-secondary {
            width: 100% !important;
            min-height: 48px !important;
            justify-content: center !important;
          }
        }
      `}</style>
    </section>
  );
};
