import React from 'react';
import { Logo } from './Logo';

export const Footer: React.FC = () => {
  return (
    <footer
      style={{
        backgroundColor: 'var(--color-midnight)',
        borderTop: '1px solid var(--color-border)',
        paddingTop: '48px',
        paddingBottom: '40px',
        position: 'relative',
        zIndex: 10,
      }}
    >
      <div className="container">
        {/* Registration Marks on Footer */}
        <div className="reg-mark tl" />
        <div className="reg-mark tr" />

        <div
          className="footer-top-row"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '24px',
            marginBottom: '32px',
          }}
        >
          {/* Logo & Sign-off */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Logo size={28} />
            <span style={{ fontSize: '13px', color: 'var(--color-muted)' }}>
              — Engineer what’s next.
            </span>
          </div>

          {/* Social Icons & Contact Links */}
          <div className="footer-links" style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <a
              href="mailto:recurva.official@gmail.com?subject=Project%20Inquiry%20-%20recurva"
              style={{
                fontSize: '13px',
                color: 'var(--color-muted)',
                textDecoration: 'none',
                fontVariantNumeric: 'tabular-nums',
                transition: 'color 0.2s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-lavender)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-muted)')}
            >
              recurva.official@gmail.com
            </a>
            <span style={{ color: 'var(--color-border)' }}>/</span>
            <a
              href="https://wa.me/923335558888?text=Hi%20recurva,%20I'd%20like%20to%20discuss%20a%20project!"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: '13px',
                color: 'var(--color-muted)',
                textDecoration: 'none',
                transition: 'color 0.2s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-lavender)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-muted)')}
            >
              WhatsApp
            </a>
            <span style={{ color: 'var(--color-border)' }}>/</span>
            <a
              href="https://instagram.com/recurva.official"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: '13px',
                color: 'var(--color-muted)',
                textDecoration: 'none',
                transition: 'color 0.2s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-lavender)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-muted)')}
            >
              Instagram
            </a>
          </div>
        </div>

        {/* Clean one-line sign-off and small "built by recurva" mark */}
        <div
          style={{
            borderTop: '1px solid var(--color-border)',
            paddingTop: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '12px',
            color: 'var(--color-muted)',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <span>© recurva. All rights reserved.</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: 'var(--color-lavender)' }} />
            built by recurva
          </span>
        </div>
      </div>

      <style>{`
        @media (max-width: 600px) {
          .footer-top-row {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 18px !important;
          }
          .footer-links {
            gap: 10px !important;
          }
        }
      `}</style>
    </footer>
  );
};
