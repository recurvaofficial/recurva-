import React from 'react';
import { usePortalAuth } from './AuthContext';
import type { PortalTab } from './types';

interface PortalLayoutProps {
  currentTab: PortalTab;
  onSelectTab: (tab: PortalTab) => void;
  children: React.ReactNode;
}

export const PortalLayout: React.FC<PortalLayoutProps> = ({
  currentTab,
  onSelectTab,
  children,
}) => {
  const { user, profile, isAdmin, signOut } = usePortalAuth();

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--color-midnight)',
        color: 'var(--color-text-primary)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top Portal Navigation Bar */}
      <header
        style={{
          borderBottom: '1px solid var(--color-border)',
          backgroundColor: 'var(--color-surface)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <div
          className="container"
          style={{
            height: '72px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '24px',
          }}
        >
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <a
              href="/"
              style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}
              title="Return to recurva public site"
            >
              <img
                src="/logo.png"
                alt="recurva"
                style={{ height: '26px', width: 'auto', display: 'block' }}
              />
            </a>
            <span
              style={{
                fontSize: '11px',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'var(--color-muted)',
                borderLeft: '1px solid var(--color-border)',
                paddingLeft: '12px',
                fontWeight: 600,
              }}
            >
              Client Portal
            </span>
          </div>

          {/* Navigation Tabs */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={() => onSelectTab('overview')}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: currentTab === 'overview' ? 'var(--color-midnight)' : 'transparent',
                color: currentTab === 'overview' ? 'var(--color-lavender)' : 'var(--color-muted)',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              Projects & Updates
            </button>

            <button
              onClick={() => onSelectTab('files')}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: currentTab === 'files' ? 'var(--color-midnight)' : 'transparent',
                color: currentTab === 'files' ? 'var(--color-lavender)' : 'var(--color-muted)',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              My Files
            </button>

            {isAdmin && (
              <button
                onClick={() => onSelectTab('admin')}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: currentTab === 'admin' ? 'rgba(239, 68, 68, 0.15)' : 'transparent',
                  color: currentTab === 'admin' ? '#F87171' : 'var(--color-muted)',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                Studio Admin
              </button>
            )}
          </nav>

          {/* User Profile & Sign Out */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#FFFFFF' }}>
                {profile?.fullName || user?.displayName || user?.email?.split('@')[0]}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>
                {isAdmin ? 'Administrator' : 'Verified Client'}
              </div>
            </div>

            <button
              onClick={signOut}
              className="btn-secondary"
              style={{
                padding: '6px 14px',
                fontSize: '12px',
                minHeight: '34px',
              }}
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main style={{ flex: 1, padding: '40px 0' }}>
        <div className="container">{children}</div>
      </main>

      {/* Portal Footer */}
      <footer
        style={{
          borderTop: '1px solid var(--color-border)',
          padding: '24px 0',
          backgroundColor: 'var(--color-surface)',
          fontSize: '12px',
          color: 'var(--color-muted)',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>© 2026 recurva software studio • Client Isolation Portal</div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <a href="/" style={{ color: 'var(--color-muted)', textDecoration: 'none' }}>
              Public Site
            </a>
            <span style={{ color: 'var(--color-border)' }}>•</span>
            <span>Security Model: Firebase Multi-Tenant Isolation</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
