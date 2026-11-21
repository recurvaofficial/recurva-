/**
 * recurva Motion Tokens
 * The single source of truth for all animation durations, easings, distances and staggers.
 * Rule: Never use bounce, overshoot or elastic easing.
 */

export const MOTION_TOKENS = {
  // Durations (in seconds for GSAP)
  duration: {
    reveal: 0.4,
    micro: 0.2,
    accordion: 0.3,
    counter: 0.4,
    strokeDraw: 0.4,
  },

  // Easings: cubic-bezier(0.22, 1, 0.36, 1) mapped to GSAP power3.out (smooth deceleration without overshoot)
  ease: {
    reveal: 'power3.out',
    micro: 'power2.out',
    linear: 'none',
  },

  // Distances
  distance: {
    rise: 24, // 24px up
    liftHover: 4, // 4px hover lift
    cardScaleMin: 0.98,
  },

  // Staggers
  stagger: {
    base: 0.08,
    faq: 0.06,
    maxItems: 6,
  },

  // ScrollTrigger Defaults
  scrollTrigger: {
    revealStart: 'top 85%',
  },
} as const;
