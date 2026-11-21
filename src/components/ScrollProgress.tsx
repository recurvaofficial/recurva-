import React, { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from '../animations/gsap';
import { useReducedMotion } from '../animations/useReducedMotion';

export const ScrollProgress: React.FC = () => {
  const lineRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  useGSAP(
    () => {
      if (!lineRef.current || prefersReduced) return;

      gsap.set(lineRef.current, { scaleX: 0, transformOrigin: 'left center' });

      gsap.to(lineRef.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      });
    },
    { scope: lineRef, dependencies: [prefersReduced] }
  );

  if (prefersReduced) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '2px',
        zIndex: 9999,
        pointerEvents: 'none',
      }}
    >
      <div
        ref={lineRef}
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: 'var(--color-lavender)',
          transformOrigin: 'left center',
          transform: 'scaleX(0)',
        }}
      />
    </div>
  );
};
