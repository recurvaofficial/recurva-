import React, { useState } from 'react';
import { usePortalAuth } from '../AuthContext';

interface LoginPageProps {
  onNavigate: (view: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { signIn, resolveTotpMfa, cancelMfa, mfaResolver, error, clearError } = usePortalAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mfaResolver) {
        await resolveTotpMfa(totpCode);
        onNavigate('overview');
      } else {
        const res = await signIn(email, password);
        if (!res.mfaRequired) {
          onNavigate('overview');
        }
      }
    } catch {
      // Error is set in AuthContext
    } finally {
      setSubmitting(false);
    }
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
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)',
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
            {mfaResolver ? 'Two-Factor Authentication' : 'Client & Admin Portal'}
          </h1>
          <p style={{ color: 'var(--color-muted)', fontSize: '14px' }}>
            {mfaResolver
              ? 'Enter the 6-digit verification code from your authenticator app.'
              : 'Sign in to access your projects, updates, and files.'}
          </p>
        </div>

        {error && (
          <div
            style={{
              padding: '12px 14px',
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '8px',
              color: '#F87171',
              fontSize: '13px',
              marginBottom: '20px',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {mfaResolver ? (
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
                Verification Code
              </label>
              <input
                type="text"
                maxLength={6}
                autoFocus
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  backgroundColor: 'var(--color-midnight)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                  color: '#FFFFFF',
                  fontSize: '20px',
                  letterSpacing: '0.3em',
                  textAlign: 'center',
                  outline: 'none',
                }}
              />
            </div>
          ) : (
            <>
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
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    clearError();
                    setEmail(e.target.value);
                  }}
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

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <label
                    style={{
                      fontSize: '12px',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color: 'var(--color-muted)',
                    }}
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => onNavigate('forgot-password')}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--color-lavender)',
                      fontSize: '12px',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    clearError();
                    setPassword(e.target.value);
                  }}
                  required
                  placeholder="Minimum 12 characters"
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
            </>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary"
            style={{
              width: '100%',
              marginTop: '8px',
              padding: '14px',
              fontSize: '15px',
              fontWeight: 600,
              cursor: submitting ? 'not-allowed' : 'pointer',
              opacity: submitting ? 0.7 : 1,
            }}
          >
            {submitting ? 'Authenticating...' : mfaResolver ? 'Verify Code' : 'Sign in'}
          </button>

          {mfaResolver && (
            <button
              type="button"
              onClick={cancelMfa}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-muted)',
                fontSize: '13px',
                cursor: 'pointer',
                textAlign: 'center',
                marginTop: '4px',
              }}
            >
              Cancel and try another account
            </button>
          )}
        </form>

        <div style={{ marginTop: '28px', borderTop: '1px solid var(--color-border)', paddingTop: '16px', textAlign: 'center' }}>
          <a
            href="/"
            style={{
              color: 'var(--color-muted)',
              fontSize: '13px',
              textDecoration: 'none',
            }}
          >
            ← Back to recurva website
          </a>
        </div>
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
