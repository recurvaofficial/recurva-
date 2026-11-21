/**
 * recurva scroll experience - fxTokens
 * STRICT COLOUR LOCK:
 * The only colours this module may use:
 * Midnight:    #0B0720
 * Surface:     #160E38
 * Deep Violet: #25134D
 * Violet:      #6A2FC8
 * Lavender:    #9D71E8
 * Lilac:       #D1B8FF
 * Mist:        #F2E9FF
 * Border:      #2A1D55
 * Muted:       #A79BC4
 * White:       #FFFFFF
 */

export const FX_COLORS = {
  midnight: '#0B0720',
  surface: '#160E38',
  deepViolet: '#25134D',
  violet: '#6A2FC8',
  lavender: '#9D71E8',
  lilac: '#D1B8FF',
  mist: '#F2E9FF',
  border: '#2A1D55',
  muted: '#A79BC4',
  white: '#FFFFFF',
} as const;

export const FX_TOKENS = {
  // Motion timings & easings
  duration: {
    reveal: 0.4,
    micro: 0.2,
    navToggle: 0.2,
    maskLine: 0.4,
    maskStagger: 0.06,
    tabRing: 0.3,
    bandWipe: 0.8,
  },
  ease: {
    reveal: 'cubic-bezier(0.22, 1, 0.36, 1)',
    gsapReveal: 'power3.out',
    micro: 'power2.out',
    linear: 'none',
  },
  distance: {
    rise: 24,
    riseDesktop: 24,
    riseMobile: 16,
    liftHover: 4,
  },
  stagger: {
    base: 0.08,
    line: 0.06,
    faq: 0.06,
  },

  // Backwards-compatible shader config
  shader: {
    swirlBlend: 50,
    swirlDetail: 1.7,
    swirlStops: ['#0B0720', '#25134D'] as [string, string],
    chromaFlow: {
      baseColor: '#25134D',
      downColor: '#160E38',
      leftColor: '#25134D',
      rightColor: '#6A2FC8',
      upColor: '#9D71E8',
    },
    flutedGlass: {
      highlightColor: '#D1B8FF',
      aberration: 0.05,
      angle: 30,
      frequency: 8,
      refraction: 4,
      softness: 0.5,
    },
  },

  // Full-bleed Hero Shader Props (calm & dark for high contrast readability)
  shaderDark: {
    swirlStops: ['#0B0720', '#25134D'] as [string, string],
    blend: 50,
    detail: 1.7,
    chromaFlow: {
      baseColor: '#25134D',
      downColor: '#160E38',
      leftColor: '#25134D',
      rightColor: '#6A2FC8',
      upColor: '#9D71E8',
    },
    flutedGlass: {
      highlightColor: '#D1B8FF',
      aberration: 0.05, // strictly between 0 and 0.1
      angle: 30,
      frequency: 8,
      refraction: 4,
      softness: 0.5,
    },
    scrimOpacity: 0.55, // Midnight at 55%
  },

  shaderLight: {
    swirlStops: ['#F2E9FF', '#D1B8FF'] as [string, string],
    blend: 50,
    detail: 1.7,
    chromaFlow: {
      baseColor: '#F2E9FF',
      downColor: '#D1B8FF',
      leftColor: '#F2E9FF',
      rightColor: '#9D71E8',
      upColor: '#D1B8FF',
    },
    flutedGlass: {
      highlightColor: '#FAF7FF',
      aberration: 0.05,
      angle: 30,
      frequency: 8,
      refraction: 4,
      softness: 0.5,
    },
    scrimOpacity: 0.60, // Mist at 60%
  },
} as const;
