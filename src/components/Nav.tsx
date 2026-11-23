import React, { useRef, useState, useEffect } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger } from '../animations/gsap';
import { useSmoothScroll } from '../animations/SmoothScroll';
import { useTheme } from '../context/ThemeContext';
import { Logo } from './Logo';

const NAV_LINKS = [
  { label: 'Services', href: '#services' },
  { label: 'Process', href: '#process' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Work', href: '#work' },
  { label: 'About', href: '#about' },
];

export const Nav: React.FC = () => {
  const navRef = useRef<HTMLElement>(null);
  const linksContainerRef = useRef<HTMLDivElement>(null);
  const underlineRef = useRef<HTMLDivElement>(null);
  const { scrollTo } = useSmoothScroll();
  const { theme, toggleTheme } = useTheme();
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Background and border transition after 80px scroll
  useGSAP(
    () => {
      if (!navRef.current) return;

      ScrollTrigger.create({
        start: 'top -80',
        end: 99999,
        onUpdate: (self) => {
          if (!navRef.current) return;
          if (self.isActive) {
            const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
            gsap.to(navRef.current, {
              backgroundColor: isDark ? 'rgba(11, 7, 32, 0.92)' : 'rgba(250, 247, 255, 0.92)',
              borderBottomColor: isDark ? '#2A1D55' : '#E6DCF8',
              duration: 0.2,
              ease: 'power2.out',
            });
          } else {
            gsap.to(navRef.current, {
              backgroundColor: 'transparent',
              borderBottomColor: 'transparent',
              duration: 0.2,
              ease: 'power2.out',
            });
          }
        },
      });

      // Track active section at viewport middle
      const sections = ['hero', 'services', 'process', 'pricing', 'work', 'about'];
      sections.forEach((sectionId) => {
        const el = document.getElementById(sectionId);
        if (!el) return;

        ScrollTrigger.create({
          trigger: el,
          start: 'top center',
          end: 'bottom center',
          onEnter: () => setActiveSection(sectionId),
          onEnterBack: () => setActiveSection(sectionId),
        });
      });
    },
    { scope: navRef }
  );

  // Animate sliding 2px Lavender underline between active links over 200ms
  useEffect(() => {
    if (!linksContainerRef.current || !underlineRef.current) return;

    const activeLinkEl = linksContainerRef.current.querySelector(
      `a[href="#${activeSection}"]`
    ) as HTMLElement | null;

    if (activeLinkEl) {
      const containerRect = linksContainerRef.current.getBoundingClientRect();
      const linkRect = activeLinkEl.getBoundingClientRect();
      const left = linkRect.left - containerRect.left;
      const width = linkRect.width;

      gsap.to(underlineRef.current, {
        left,
        width,
        opacity: 1,
        duration: 0.2, // 200ms
        ease: 'power2.out',
      });
    } else {
      gsap.to(underlineRef.current, {
        opacity: 0,
        duration: 0.2,
      });
    }
  }, [activeSection]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    scrollTo(href, { offset: -80 });
  };

  return (
    <header
      ref={navRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '80px',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        backgroundColor: 'transparent',
        borderBottom: '1px solid transparent',
        transition: 'background-color 0.2s, border-color 0.2s',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
        }}
      >
        <Logo />

        {/* Desktop Nav Links */}
        <nav
          ref={linksContainerRef}
          className="desktop-nav-links"
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            gap: '32px',
            backgroundColor: 'transparent',
          }}
          aria-label="Main Navigation"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link.href)}
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '15px',
                fontWeight: 600,
                color: 'var(--color-text-primary)',
                textDecoration: 'none',
                padding: '8px 0',
                transition: 'color 0.2s ease, opacity 0.2s ease',
                opacity: activeSection === link.href.slice(1) ? 1 : 0.8,
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = activeSection === link.href.slice(1) ? '1' : '0.8')}
            >
              {link.label}
            </a>
          ))}

          {/* Sliding 2px Lavender Underline */}
          <div
            ref={underlineRef}
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              height: '2px',
              backgroundColor: 'var(--color-lavender)',
              opacity: 0,
              pointerEvents: 'none',
            }}
          />
        </nav>

        {/* Right Actions: Theme Toggle & CTA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }} className="nav-right-actions">
          {/* Portal Link */}
          <a
            href="/portal"
            className="nav-portal-pill"
            style={{
              fontSize: '13px',
              fontWeight: 600,
              color: 'var(--color-lavender)',
              textDecoration: 'none',
              padding: '6px 14px',
              border: '1px solid var(--color-border)',
              borderRadius: '999px',
              backgroundColor: 'var(--color-surface)',
              transition: 'border-color 0.2s',
              whiteSpace: 'nowrap',
            }}
          >
            Portal
          </a>

          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-text-primary)',
              cursor: 'pointer',
              transition: 'border-color 0.2s ease, transform 0.2s ease',
              flexShrink: 0,
            }}
          >
            {theme === 'dark' ? (
              // Sun icon for light mode switch
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              // Moon icon for dark mode switch
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          <a
            href="#final-cta"
            onClick={(e) => handleLinkClick(e, '#final-cta')}
            className="btn-primary desktop-cta"
            style={{
              height: '44px',
              padding: '0 24px',
              fontSize: '14px',
              fontWeight: 500,
            }}
          >
            Start a project
          </a>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
            aria-expanded={mobileMenuOpen}
            style={{
              display: 'none',
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
              width: '42px',
              height: '42px',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-text-primary)',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            {mobileMenuOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          style={{
            position: 'fixed',
            top: '80px',
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(8px)',
            zIndex: 999,
          }}
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            style={{
              backgroundColor: 'var(--color-surface)',
              borderBottom: '1px solid var(--color-border)',
              padding: '28px 24px 36px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
              maxHeight: 'calc(100vh - 80px)',
              overflowY: 'auto',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '18px',
                  fontWeight: 600,
                  color: 'var(--color-text-primary)',
                  textDecoration: 'none',
                  padding: '12px 0',
                  borderBottom: '1px solid var(--color-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span>{link.label}</span>
                <span style={{ color: 'var(--color-lavender)', fontSize: '14px' }}>→</span>
              </a>
            ))}

            <a
              href="/portal"
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '18px',
                fontWeight: 600,
                color: 'var(--color-lavender)',
                textDecoration: 'none',
                padding: '12px 0',
                borderBottom: '1px solid var(--color-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span>Client Portal</span>
              <span
                style={{
                  fontSize: '10px',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  backgroundColor: 'var(--color-deep-violet)',
                  border: '1px solid var(--color-border)',
                }}
              >
                LOGIN
              </span>
            </a>

            <a
              href="#final-cta"
              onClick={(e) => handleLinkClick(e, '#final-cta')}
              className="btn-primary"
              style={{
                marginTop: '16px',
                height: '48px',
                width: '100%',
                fontSize: '16px',
                fontWeight: 600,
                textAlign: 'center',
                justifyContent: 'center',
              }}
            >
              Start a project
            </a>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 960px) {
          .desktop-nav-links {
            display: none !important;
          }
          .mobile-menu-btn {
            display: inline-flex !important;
          }
        }
        @media (max-width: 768px) {
          .desktop-cta {
            display: none !important;
          }
        }
        @media (max-width: 400px) {
          .nav-portal-pill {
            padding: 5px 10px !important;
            font-size: 12px !important;
          }
        }
      `}</style>
    </header>
  );
};
