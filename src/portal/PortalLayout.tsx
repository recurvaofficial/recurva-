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
        className="portal-header"
        style={{
          borderBottom: '1px solid var(--color-border)',
          backgroundColor: 'var(--color-surface)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <div
          className="container portal-header-inner"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            minHeight: '68px',
            paddingTop: '8px',
            paddingBottom: '8px',
          }}
        >
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }} className="portal-logo-group">
            <a
              href="/"
              style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}
              title="Return to recurva public site"
            >
              <img
                src="/logo.png"
                alt="recurva"
                style={{ height: '24px', width: 'auto', display: 'block' }}
              />
            </a>
            <span
              className="portal-badge"
              style={{
                fontSize: '11px',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'var(--color-muted)',
                borderLeft: '1px solid var(--color-border)',
                paddingLeft: '10px',
                fontWeight: 600,
                whiteSpace: 'nowrap',
              }}
            >
              Portal
            </span>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="portal-nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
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
                whiteSpace: 'nowrap',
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
                whiteSpace: 'nowrap',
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
                  whiteSpace: 'nowrap',
                }}
              >
                Studio Admin
              </button>
            )}
          </nav>

          {/* User Profile & Sign Out */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }} className="portal-user-actions">
            <div style={{ textAlign: 'right' }} className="portal-user-info">
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#FFFFFF', maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {profile?.fullName || user?.displayName || user?.email?.split('@')[0]}
              </div>
              <div style={{ fontSize: '10px', color: 'var(--color-muted)' }}>
                {isAdmin ? 'Administrator' : 'Client'}
              </div>
            </div>

            <button
              onClick={signOut}
              className="btn-secondary"
              style={{
                padding: '6px 12px',
                fontSize: '12px',
                minHeight: '32px',
                borderRadius: '6px',
                whiteSpace: 'nowrap',
              }}
            >
              Sign out
            </button>
          </div>
        </div>

        {/* Mobile Navigation Strip (horizontal scroll) */}
        <div
          className="portal-nav-mobile"
          style={{
            display: 'none',
            overflowX: 'auto',
            whiteSpace: 'nowrap',
            borderTop: '1px solid var(--color-border)',
            padding: '8px 16px',
            gap: '8px',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          <button
            onClick={() => onSelectTab('overview')}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: currentTab === 'overview' ? 'var(--color-midnight)' : 'transparent',
              color: currentTab === 'overview' ? 'var(--color-lavender)' : 'var(--color-muted)',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            Projects & Updates
          </button>

          <button
            onClick={() => onSelectTab('files')}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: currentTab === 'files' ? 'var(--color-midnight)' : 'transparent',
              color: currentTab === 'files' ? 'var(--color-lavender)' : 'var(--color-muted)',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            My Files
          </button>

          {isAdmin && (
            <button
              onClick={() => onSelectTab('admin')}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: currentTab === 'admin' ? 'rgba(239, 68, 68, 0.15)' : 'transparent',
                color: currentTab === 'admin' ? '#F87171' : 'var(--color-muted)',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              Studio Admin
            </button>
          )}
        </div>
      </header>

      {/* Main Body */}
      <main style={{ flex: 1, padding: '32px 0' }} className="portal-main">
        <div className="container">{children}</div>
      </main>

      <style>{`
        @media (max-width: 860px) {
          .portal-nav-desktop {
            display: none !important;
          }
          .portal-nav-mobile {
            display: flex !important;
          }
          .portal-main {
            padding: 24px 0 !important;
          }
        }
        @media (max-width: 480px) {
          .portal-user-info div:last-child {
            display: none !important;
          }
        }
      `}</style>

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
