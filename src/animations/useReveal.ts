import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from './gsap';
import { MOTION_TOKENS } from './tokens';
import { useReducedMotion } from './useReducedMotion';

interface UseRevealOptions {
  distance?: number;
  duration?: number;
  delay?: number;
  start?: string;
  trigger?: HTMLElement | string | null;
}

export const useReveal = <T extends HTMLElement = HTMLDivElement>(options: UseRevealOptions = {}) => {
  const ref = useRef<T>(null);
  const prefersReduced = useReducedMotion();

  const {
    distance = MOTION_TOKENS.distance.rise,
    duration = MOTION_TOKENS.duration.reveal,
    delay = 0,
    start = MOTION_TOKENS.scrollTrigger.revealStart,
  } = options;

  useGSAP(
    () => {
      if (!ref.current) return;

      if (prefersReduced) {
        gsap.set(ref.current, { opacity: 0 });
        gsap.to(ref.current, {
          opacity: 1,
          duration: MOTION_TOKENS.duration.micro,
          delay,
          scrollTrigger: {
            trigger: ref.current,
            start,
            once: true,
          },
        });
        return;
      }

      // Initial state set in JS (React StrictMode & JS fallback safe)
      gsap.set(ref.current, {
        opacity: 0,
        y: distance,
      });

      gsap.to(ref.current, {
        opacity: 1,
        y: 0,
        duration,
        delay,
        ease: MOTION_TOKENS.ease.reveal,
        scrollTrigger: {
          trigger: ref.current,
          start,
          once: true,
        },
      });
    },
    { scope: ref, dependencies: [prefersReduced, distance, duration, delay, start] }
  );

  return ref;
};
