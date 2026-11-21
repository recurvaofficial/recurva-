import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from './gsap';
import { useReducedMotion } from './useReducedMotion';

interface UseParallaxOptions {
  speed?: number; // e.g. 0.3, 0.6, 0.9
  direction?: 'up' | 'down';
  trigger?: HTMLElement | string | null;
}

export const useParallax = <T extends HTMLElement = HTMLDivElement>(options: UseParallaxOptions = {}) => {
  const ref = useRef<T>(null);
  const prefersReduced = useReducedMotion();
  const { speed = 0.3, direction = 'up' } = options;

  useGSAP(
    () => {
      if (!ref.current || prefersReduced) return;

      const factor = direction === 'up' ? -1 : 1;
      const distance = 100 * speed * factor;

      gsap.to(ref.current, {
        y: distance,
        ease: 'none',
        scrollTrigger: {
          trigger: ref.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    },
    { scope: ref, dependencies: [prefersReduced, speed, direction] }
  );

  return ref;
};
