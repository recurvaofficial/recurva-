import React, { useState } from 'react';
import { usePortalAuth } from '../AuthContext';

interface ForgotPasswordPageProps {
  onNavigate: (view: string) => void;
}

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({ onNavigate }) => {
  const { sendPasswordReset } = usePortalAuth();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await sendPasswordReset(email);
    setLoading(false);
    setSubmitted(true);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--color-midnight)',
        padding: '24px',
        color: 'var(--color-text-primary)',
      }}
    >
      <div
        className="auth-card"
        style={{
          width: '100%',
          maxWidth: '440px',
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: '16px',
          padding: '36px',
        }}
      >
        <div style={{ marginBottom: '28px', textAlign: 'center' }}>
          <img
            src="/logo.png"
            alt="recurva"
            style={{ height: '28px', width: 'auto', margin: '0 auto 16px', display: 'block' }}
          />
          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '24px',
              fontWeight: 600,
              letterSpacing: '-0.02em',
              marginBottom: '6px',
            }}
          >
            Reset password
          </h1>
          <p style={{ color: 'var(--color-muted)', fontSize: '14px' }}>
            Enter your email to receive password reset instructions.
          </p>
        </div>

        {submitted ? (
          <div
            style={{
              padding: '16px',
              backgroundColor: 'rgba(157, 113, 232, 0.1)',
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
              color: 'var(--color-text-primary)',
              fontSize: '14px',
              lineHeight: 1.5,
              textAlign: 'center',
            }}
          >
            If an account exists for <strong>{email}</strong>, a password reset link has been dispatched.
            <div style={{ marginTop: '20px' }}>
              <button
                onClick={() => onNavigate('login')}
                className="btn-primary"
                style={{ width: '100%', padding: '12px' }}
              >
                Return to sign in
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--color-muted)',
                  marginBottom: '8px',
                }}
              >
                Account Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="name@company.com"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  backgroundColor: 'var(--color-midnight)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                  color: '#FFFFFF',
                  fontSize: '14px',
                  outline: 'none',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{
                width: '100%',
                padding: '14px',
                fontSize: '15px',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? 'Sending link...' : 'Send reset link'}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('login')}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-muted)',
                fontSize: '13px',
                cursor: 'pointer',
                textAlign: 'center',
              }}
            >
              Cancel
            </button>
          </form>
        )}
      </div>

      <style>{`
        @media (max-width: 480px) {
          .auth-card {
            padding: 24px 18px !important;
          }
        }
      `}</style>
    </div>
  );
};
