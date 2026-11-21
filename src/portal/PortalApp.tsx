import React, { useState } from 'react';
import { AuthProvider, usePortalAuth } from './AuthContext';
import { PortalLayout } from './PortalLayout';
import { LoginPage } from './pages/LoginPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { AcceptInvitePage } from './pages/AcceptInvitePage';
import { OverviewPage } from './pages/OverviewPage';
import { FilesPage } from './pages/FilesPage';
import { AdminPage } from './pages/AdminPage';
import type { PortalTab } from './types';

const PortalRouter: React.FC = () => {
  const { user, loading } = usePortalAuth();
  const [currentTab, setCurrentTab] = useState<PortalTab>('overview');
  const [oobCode] = useState<string | undefined>(() => {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    const code = params.get('oobCode');
    return code && (mode === 'resetPassword' || mode === 'signIn') ? code : undefined;
  });
  const [authView, setAuthView] = useState<'login' | 'forgot-password' | 'accept-invite'>(() => {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    const code = params.get('oobCode');
    return code && (mode === 'resetPassword' || mode === 'signIn') ? 'accept-invite' : 'login';
  });

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'var(--color-midnight)',
          color: 'var(--color-muted)',
          fontSize: '15px',
        }}
      >
        Initializing secure session...
      </div>
    );
  }

  // If user is not authenticated, display Auth views
  if (!user) {
    if (authView === 'forgot-password') {
      return <ForgotPasswordPage onNavigate={(v) => setAuthView(v as any)} />;
    }
    if (authView === 'accept-invite') {
      return <AcceptInvitePage onNavigate={(v) => setAuthView(v as any)} oobCode={oobCode} />;
    }
    return (
      <LoginPage
        onNavigate={(view) => {
          if (view === 'forgot-password' || view === 'accept-invite' || view === 'login') {
            setAuthView(view);
          } else {
            setCurrentTab(view as PortalTab);
          }
        }}
      />
    );
  }

  // If user is authenticated, render Portal Layout with selected Tab
  return (
    <PortalLayout currentTab={currentTab} onSelectTab={setCurrentTab}>
      {currentTab === 'overview' && <OverviewPage />}
      {currentTab === 'files' && <FilesPage />}
      {currentTab === 'admin' && <AdminPage />}
    </PortalLayout>
  );
};

export const PortalApp: React.FC = () => {
  return (
    <AuthProvider>
      <PortalRouter />
    </AuthProvider>
  );
};
