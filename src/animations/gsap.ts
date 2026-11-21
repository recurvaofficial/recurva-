import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register ScrollTrigger once globally
gsap.registerPlugin(ScrollTrigger);

// Global ticker and lag smoothing configuration
gsap.ticker.lagSmoothing(0);

// Global refresh helper to re-calculate scroll positions safely
export const refreshScrollTrigger = () => {
  ScrollTrigger.refresh();
};

export { gsap, ScrollTrigger };
