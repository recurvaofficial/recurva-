import React from 'react';

interface NotFoundPageProps {
  onNavigate?: (view: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigate }) => {
  return (
    <div
      style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '32px',
        color: 'var(--color-text-primary)',
      }}
    >
      <div
        style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '24px',
          fontSize: '24px',
        }}
      >
        ✕
      </div>
      <h1
        style={{
          fontFamily: 'var(--font-heading)',
          fontSize: '28px',
          fontWeight: 600,
          letterSpacing: '-0.02em',
          marginBottom: '8px',
        }}
      >
        Item Not Found
      </h1>
      <p
        style={{
          color: 'var(--color-muted)',
          fontSize: '15px',
          maxWidth: '420px',
          lineHeight: 1.5,
          marginBottom: '28px',
        }}
      >
        The requested item does not exist or you do not have permission to view it.
      </p>
      {onNavigate && (
        <button
          onClick={() => onNavigate('overview')}
          className="btn-secondary"
          style={{ padding: '10px 24px' }}
        >
          Return to Overview
        </button>
      )}
    </div>
  );
};
