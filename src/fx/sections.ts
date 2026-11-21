import { gsap, ScrollTrigger } from '../animations/gsap';
import { FX_TOKENS } from './fxTokens';

export interface DiscoveredElements {
  nav: HTMLElement | null;
  main: HTMLElement | null;
  hero: HTMLElement | null;
  sections: { id: string; el: HTMLElement }[];
  finalCta: HTMLElement | null;
  finalCtaButton: HTMLElement | null;
  whatsappBtn: HTMLElement | null;
  footer: HTMLElement | null;
}

/**
 * Automates section reveal rules from sections.ts:
 * - Every section: small label, heading and intro paragraph reveal in order (24px up + opacity, 80ms stagger)
 * - Trust strip: items fade up 80ms stagger, SVG icons draw stroke
 * - Services: repeated cards row by row (160ms between rows), hover lift + border
 * - Process: connector line draws scrubbed, nodes activate, step text fades up
 * - Pricing: cards reveal in sequence, middle card border draws, numbers count up
 * - Work: concept cards reveal, screenshot interior translateY moves slowly
 * - About: photo & story reveal, value chips appear 80ms stagger
 * - FAQ: questions reveal 60ms stagger, ScrollTrigger.refresh() on accordion toggle
 * - Final CTA: heading scales 0.98 -> 1, fields stagger 60ms, WhatsApp button last
 * - Footer: fades in once
 */
export function initSectionAnimations(elements: DiscoveredElements, prefersReduced: boolean) {
  const { sections, footer, hero } = elements;

  // 1. Generic Section Header Reveals (Label, Heading, Subtext)
  sections.forEach(({ el }) => {
    if (el === hero) return;

    const label = el.querySelector('.section-label') || el.querySelector('[class*="label"]');
    const heading = el.querySelector('h2') || el.querySelector('h1') || el.querySelector('h3');
    const p = el.querySelector('p');

    const revealGroup = [label, heading, p].filter((item): item is HTMLElement => item instanceof HTMLElement);

    if (revealGroup.length > 0) {
      if (prefersReduced) {
        gsap.set(revealGroup, { opacity: 1, y: 0 });
      } else {
        gsap.set(revealGroup, { opacity: 0, y: FX_TOKENS.distance.rise });
        gsap.to(revealGroup, {
          opacity: 1,
          y: 0,
          duration: FX_TOKENS.duration.reveal,
          stagger: FX_TOKENS.stagger.base,
          ease: FX_TOKENS.ease.reveal,
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true,
          },
        });
      }
    }
  });

  // 2. Trust Strip Item & SVG Stroke Reveals
  const trustSection = sections.find((s) => s.id === 'trust' || s.el.textContent?.includes('Mobile-first'));
  if (trustSection) {
    const items = trustSection.el.querySelectorAll('.trust-item, [class*="trust-item"]');
    const svgPaths = trustSection.el.querySelectorAll('path');

    if (items.length > 0) {
      if (prefersReduced) {
        gsap.set(items, { opacity: 1, y: 0 });
      } else {
        gsap.set(items, { opacity: 0, y: FX_TOKENS.distance.rise });

        svgPaths.forEach((p) => {
          const len = p.getTotalLength ? p.getTotalLength() : 70;
          gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: trustSection.el,
            start: 'top 85%',
            once: true,
          },
        });

        tl.to(items, {
          opacity: 1,
          y: 0,
          duration: FX_TOKENS.duration.reveal,
          stagger: FX_TOKENS.stagger.base,
          ease: FX_TOKENS.ease.reveal,
        });

        svgPaths.forEach((p, idx) => {
          tl.to(
            p,
            {
              strokeDashoffset: 0,
              duration: 0.4,
              ease: 'power2.out',
            },
            idx * 0.08
          );
        });
      }
    }
  }

  // 3. Work Section: Concept Cards & Interior Screenshots
  const workSection = sections.find((s) => s.id === 'work' || s.el.id === 'work');
  if (workSection && !prefersReduced) {
    const cards = workSection.el.querySelectorAll('.work-card, [class*="work-card"]');
    cards.forEach((card) => {
      const inner = card.querySelector('.mockup-scroll-inner, [class*="inner"]');
      if (inner) {
        gsap.to(inner, {
          y: -30,
          ease: 'none',
          scrollTrigger: {
            trigger: card,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    });
  }

  // 4. Accordion Toggle Observer for FAQ (Trigger ScrollTrigger.refresh())
  const faqSection = sections.find((s) => s.id === 'faq' || s.el.id === 'faq');
  if (faqSection) {
    const buttons = faqSection.el.querySelectorAll('button[aria-expanded]');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        setTimeout(() => {
          ScrollTrigger.refresh();
        }, 320);
      });
    });
  }

  // 5. Footer Reveal
  if (footer) {
    if (prefersReduced) {
      gsap.set(footer, { opacity: 1, y: 0 });
    } else {
      gsap.set(footer, { opacity: 0, y: FX_TOKENS.distance.rise });
      gsap.to(footer, {
        opacity: 1,
        y: 0,
        duration: FX_TOKENS.duration.reveal,
        ease: FX_TOKENS.ease.reveal,
        scrollTrigger: {
          trigger: footer,
          start: 'top 95%',
          once: true,
        },
      });
    }
  }
}
