import React, { useState } from 'react';
import { usePortalAuth } from '../AuthContext';

interface AcceptInvitePageProps {
  onNavigate: (view: string) => void;
  oobCode?: string;
}

export const AcceptInvitePage: React.FC<AcceptInvitePageProps> = ({ onNavigate, oobCode }) => {
  const { confirmPasswordReset, error } = usePortalAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (password.length < 12) {
      setLocalError('Password must be at least 12 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }

    if (!oobCode) {
      setLocalError('No action code provided in URL. Please check your invitation link.');
      return;
    }

    setLoading(true);
    try {
      await confirmPasswordReset(oobCode, password);
      setSuccess(true);
    } catch {
      // Error handled by AuthContext
    } finally {
      setLoading(false);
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
            Set your password
          </h1>
          <p style={{ color: 'var(--color-muted)', fontSize: '14px' }}>
            Choose a secure password (minimum 12 characters) to activate your account.
          </p>
        </div>

        {(error || localError) && (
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
            {error || localError}
          </div>
        )}

        {success ? (
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                padding: '16px',
                backgroundColor: 'rgba(157, 113, 232, 0.1)',
                border: '1px solid var(--color-border)',
                borderRadius: '8px',
                fontSize: '14px',
                marginBottom: '20px',
              }}
            >
              Your password has been successfully set. You can now sign in to your portal.
            </div>
            <button
              onClick={() => onNavigate('login')}
              className="btn-primary"
              style={{ width: '100%', padding: '14px' }}
            >
              Go to sign in
            </button>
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
                New Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="At least 12 characters"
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
              <div
                style={{
                  fontSize: '11px',
                  marginTop: '4px',
                  color: password.length >= 12 ? 'var(--color-lavender)' : 'var(--color-muted)',
                }}
              >
                Length: {password.length} / 12 characters minimum
              </div>
            </div>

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
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Re-enter password"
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
              disabled={loading || password.length < 12}
              className="btn-primary"
              style={{
                width: '100%',
                padding: '14px',
                fontSize: '15px',
                fontWeight: 600,
                marginTop: '8px',
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? 'Activating account...' : 'Set password & activate'}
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
