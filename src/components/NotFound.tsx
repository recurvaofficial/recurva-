import React from 'react';
import { Logo } from './Logo';

export const NotFound: React.FC = () => {
  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--color-midnight)',
        color: 'var(--color-text-primary)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '24px',
        position: 'relative',
        fontFamily: 'var(--font-body)',
      }}
    >
      {/* Registration Marks on 404 container */}
      <div
        style={{
          width: '100%',
          maxWidth: '560px',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-cards)',
          padding: '48px 36px',
          backgroundColor: 'var(--color-surface)',
          position: 'relative',
          textAlign: 'center',
        }}
      >
        <div className="reg-mark tl" />
        <div className="reg-mark tr" />
        <div className="reg-mark bl" />
        <div className="reg-mark br" />

        <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'center' }}>
          <Logo size={36} />
        </div>

        <div className="section-index" style={{ justifyContent: 'center' }}>
          <span className="index-num">404</span> / SPECIFICATION ERROR
        </div>

        <h1 style={{ fontSize: '36px', lineHeight: '40px', margin: '16px 0 12px 0' }}>
          Coordinate not found<span style={{ color: 'var(--color-lavender)' }}>.</span>
        </h1>

        <p style={{ fontSize: '15px', color: 'var(--color-muted)', margin: '0 auto 32px auto', maxWidth: '42ch' }}>
          The requested coordinate or drawing sheet does not exist in the recurva specification.
        </p>

        <a href="/" className="btn-primary" style={{ padding: '0 24px', height: '44px' }}>
          Return to drawing index
        </a>
      </div>
    </div>
  );
};
