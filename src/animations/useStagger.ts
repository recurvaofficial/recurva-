import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from './gsap';
import { MOTION_TOKENS } from './tokens';
import { useReducedMotion } from './useReducedMotion';

interface UseStaggerOptions {
  selector: string;
  stagger?: number;
  distance?: number;
  duration?: number;
  start?: string;
  delay?: number;
}

export const useStagger = <T extends HTMLElement = HTMLDivElement>(options: UseStaggerOptions) => {
  const containerRef = useRef<T>(null);
  const prefersReduced = useReducedMotion();

  const {
    selector,
    stagger = MOTION_TOKENS.stagger.base,
    distance = MOTION_TOKENS.distance.rise,
    duration = MOTION_TOKENS.duration.reveal,
    start = MOTION_TOKENS.scrollTrigger.revealStart,
    delay = 0,
  } = options;

  useGSAP(
    () => {
      if (!containerRef.current) return;
      const elements = containerRef.current.querySelectorAll(selector);
      if (!elements.length) return;

      if (prefersReduced) {
        gsap.set(elements, { opacity: 0 });
        gsap.to(elements, {
          opacity: 1,
          duration: MOTION_TOKENS.duration.micro,
          stagger: 0.05,
          delay,
          scrollTrigger: {
            trigger: containerRef.current,
            start,
            once: true,
          },
        });
        return;
      }

      gsap.set(elements, {
        opacity: 0,
        y: distance,
      });

      gsap.to(elements, {
        opacity: 1,
        y: 0,
        duration,
        stagger,
        delay,
        ease: MOTION_TOKENS.ease.reveal,
        scrollTrigger: {
          trigger: containerRef.current,
          start,
          once: true,
        },
      });
    },
    { scope: containerRef, dependencies: [prefersReduced, selector, stagger, distance, duration, start, delay] }
  );

  return containerRef;
};
