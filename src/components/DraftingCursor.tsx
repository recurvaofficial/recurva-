import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../animations/useReducedMotion';

/**
 * Drafting-style crosshair cursor:
 * - Two 1px lines, 14px long each, Lavender (#9D71E8)
 * - Coordinate readout in white at 70% opacity, sits 14px below-right of the pointer
 * - Readout hides while the pointer is over the headline, subtext or buttons so it never overlaps text
 * - Over links & buttons: crosshair rotates 45deg into an 'x' over 200ms
 * - Desktop only, off for touch & reduced motion
 */
export const DraftingCursor: React.FC = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const prefersReduced = useReducedMotion();
  const [isHoveringClickable, setIsHoveringClickable] = useState(false);
  const [isOverText, setIsOverText] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) {
      setIsTouchDevice(true);
      return;
    }

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId: number;

    const onMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;

      const target = e.target as HTMLElement | null;
      if (target) {
        // Check clickable
        const isClickable = Boolean(
          target.closest('a') ||
            target.closest('button') ||
            target.closest('input') ||
            target.closest('select') ||
            target.closest('textarea') ||
            target.closest('.service-row')
        );
        setIsHoveringClickable(isClickable);

        // Check if over headline, subtext, label, or buttons in Hero
        const isTextElement = Boolean(
          target.closest('.hero-content') ||
            target.closest('#hero-heading') ||
            target.closest('h1') ||
            target.closest('h2') ||
            target.closest('h3') ||
            target.closest('p') ||
            target.closest('label') ||
            target.closest('.section-index') ||
            target.closest('.btn-primary') ||
            target.closest('.btn-secondary')
        );
        setIsOverText(isTextElement);
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });

    const pad = (n: number) => Math.max(0, Math.floor(n)).toString().padStart(4, '0');

    const tick = () => {
      currentX += (targetX - currentX) * 0.2;
      currentY += (targetY - currentY) * 0.2;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }

      if (textRef.current && targetX >= 0) {
        textRef.current.textContent = `x ${pad(targetX)}  y ${pad(targetY)}`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (prefersReduced || isTouchDevice) return null;

  return (
    <div
      ref={cursorRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        pointerEvents: 'none',
        zIndex: 99999,
        willChange: 'transform',
      }}
      aria-hidden="true"
    >
      {/* Crosshair (rotates 45deg into 'x' when over clickable) */}
      <div
        style={{
          position: 'relative',
          width: '14px',
          height: '14px',
          transform: `translate(-50%, -50%) rotate(${isHoveringClickable ? '45deg' : '0deg'})`,
          transition: 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '6.5px',
            left: 0,
            width: '14px',
            height: '1px',
            backgroundColor: '#9D71E8',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: '6.5px',
            top: 0,
            width: '1px',
            height: '14px',
            backgroundColor: '#9D71E8',
          }}
        />
      </div>

      {/* Coordinate Readout: white at 70% opacity, 14px lower-right, hides while over text */}
      <span
        ref={textRef}
        style={{
          position: 'absolute',
          top: '14px',
          left: '14px',
          fontFamily: 'var(--font-body)',
          fontSize: '11px',
          fontWeight: 500,
          color: 'rgba(255, 255, 255, 0.70)',
          fontVariantNumeric: 'tabular-nums',
          whiteSpace: 'nowrap',
          letterSpacing: '0.04em',
          userSelect: 'none',
          opacity: isOverText ? 0 : 1,
          transition: 'opacity 0.15s ease',
        }}
      >
        x 0000  y 0000
      </span>
    </div>
  );
};
