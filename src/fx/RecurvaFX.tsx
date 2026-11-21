/**
 * RecurvaFX.tsx
 * ==============================================================================
 * Drop-in Scroll Experience Module for recurva website.
 *
 * HOW IT FINDS DOM ELEMENTS (Selector Discovery & Fallbacks):
 * 1. nav: document.querySelector('nav') || document.querySelector('header')
 * 2. main: document.querySelector('main') || document.body
 * 3. sections:
 *    - reads nav anchor links (href="#id") and queries document.getElementById(id)
 *    - fallback: direct <section> children of <main> in canonical order:
 *      ['hero', 'services', 'process', 'pricing', 'work', 'about', 'faq', 'final-cta']
 * 4. hero: first section or document.getElementById('hero')
 * 5. final CTA: last section before <footer> or document.getElementById('final-cta')
 * 6. CTA button: first <button> or <a> inside final CTA
 * 7. WhatsApp button: element with href*="wa.me" or class*="whatsapp"
 *
 * Rule: If anything is not found, skip that part silently. Never throw.
 * ==============================================================================
 */

import React, { useRef, useState, useEffect } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger } from '../animations/gsap';
import { useReducedMotion } from '../animations/useReducedMotion';
import { FX_TOKENS } from './fxTokens';
import { initSectionAnimations, type DiscoveredElements } from './sections';
import './fx.css';

export const RecurvaFX: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  const [discovered, setDiscovered] = useState<DiscoveredElements | null>(null);

  const prefersReduced = useReducedMotion();

  // 1. Element Discovery on Mount
  useEffect(() => {
    try {
      const nav =
        (document.querySelector('header') as HTMLElement) ||
        (document.querySelector('nav') as HTMLElement);
      const main = document.querySelector('main') || document.body;
      const footer = document.querySelector('footer');

      // Discover sections
      const navLinks = nav ? Array.from(nav.querySelectorAll('a[href^="#"]')) : [];
      let sectionList: { id: string; el: HTMLElement }[] = [];

      navLinks.forEach((link) => {
        const href = link.getAttribute('href');
        if (href && href.length > 1) {
          const id = href.slice(1);
          const el = document.getElementById(id);
          if (el && !sectionList.some((s) => s.el === el)) {
            sectionList.push({ id, el });
          }
        }
      });

      if (sectionList.length === 0 && main) {
        const sectionEls = Array.from(main.querySelectorAll('section'));
        const defaultIds = ['hero', 'services', 'process', 'pricing', 'work', 'about', 'faq', 'final-cta'];
        sectionList = sectionEls.map((el, i) => ({
          id: el.id || defaultIds[i] || `section-${i}`,
          el,
        }));
      }

      const hero = document.getElementById('hero') || sectionList[0]?.el || null;
      const finalCta =
        document.getElementById('final-cta') ||
        (sectionList.length > 0 ? sectionList[sectionList.length - 1].el : null);

      const finalCtaButton = finalCta
        ? (finalCta.querySelector('button[type="submit"]') as HTMLElement) ||
          (finalCta.querySelector('button') as HTMLElement) ||
          (finalCta.querySelector('a') as HTMLElement)
        : null;

      const whatsappBtn =
        (document.querySelector('a[href*="wa.me"]') as HTMLElement) ||
        (document.querySelector('[class*="whatsapp"]') as HTMLElement) ||
        null;

      const elements: DiscoveredElements = {
        nav: nav as HTMLElement | null,
        main: main as HTMLElement | null,
        hero: hero as HTMLElement | null,
        sections: sectionList,
        finalCta: finalCta as HTMLElement | null,
        finalCtaButton,
        whatsappBtn,
        footer: footer as HTMLElement | null,
      };

      setDiscovered(elements);
    } catch (e) {
      console.warn('[recurva fx] Error during discovery (skipped silently):', e);
    }
  }, []);

  useEffect(() => {
    if (!discovered) return;

    const handleResize = () => {
      ScrollTrigger.refresh();
    };

    window.addEventListener('resize', handleResize);
    if (document.fonts) {
      document.fonts.ready.then(handleResize);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [discovered]);

  // 3. GSAP Master Choreography
  useGSAP(
    () => {
      if (!discovered) return;

      ScrollTrigger.refresh();

      // PART A. HERO - Load sequence & tilted cards
      if (discovered.hero) {
        const heroEl = discovered.hero;

        const ring = heroEl.querySelector('[class*="ring"], [class*="Ring"]');
        if (ring && !prefersReduced) {
          ring.classList.add('fx-hero-ring');
          gsap.to(ring, {
            y: -100,
            ease: 'none',
            scrollTrigger: {
              trigger: heroEl,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });
        }

        const conceptCards = heroEl.querySelectorAll('.card-surface, [class*="card"]');
        if (conceptCards.length >= 2 && !prefersReduced) {
          const cardLeft = conceptCards[0] as HTMLElement;
          const cardRight = conceptCards[1] as HTMLElement;

          gsap.to(cardLeft, {
            rotation: -2,
            y: -160,
            opacity: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: heroEl,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });

          gsap.to(cardRight, {
            rotation: 2,
            y: -240,
            opacity: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: heroEl,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });
        }
      }

      // PART E. SECTION AUTOMATIONS
      initSectionAnimations(discovered, prefersReduced);

      // PART F. GLOBAL BEHAVIOURS
      if (discovered.nav) {
        ScrollTrigger.create({
          start: 'top -80',
          end: 'max',
          onUpdate: (self) => {
            if (self.isActive) {
              discovered.nav?.classList.add('fx-scrolled');
            } else {
              discovered.nav?.classList.remove('fx-scrolled');
            }
          },
        });
      }

      if (discovered.whatsappBtn && discovered.hero && !prefersReduced) {
        gsap.set(discovered.whatsappBtn, { opacity: 0, scale: 0.9, pointerEvents: 'none' });

        ScrollTrigger.create({
          trigger: discovered.hero,
          start: 'bottom top+=80',
          onEnter: () => {
            gsap.to(discovered.whatsappBtn, {
              opacity: 1,
              scale: 1,
              duration: FX_TOKENS.duration.micro,
              ease: FX_TOKENS.ease.micro,
              pointerEvents: 'auto',
            });
          },
          onLeaveBack: () => {
            gsap.to(discovered.whatsappBtn, {
              opacity: 0,
              scale: 0.9,
              duration: FX_TOKENS.duration.micro,
              ease: 'power2.in',
              pointerEvents: 'none',
            });
          },
        });
      }
    },
    { scope: containerRef, dependencies: [discovered, prefersReduced] }
  );

  return (
    <div ref={containerRef} className="fx-root" aria-hidden="true" />
  );
};

export default RecurvaFX;
