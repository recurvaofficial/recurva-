import React, { useState, useEffect } from 'react';
import { collection, doc, setDoc, getDocs, query, getDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '../firebase';
import { usePortalAuth } from '../AuthContext';
import type { Project, UserProfile } from '../types';
import { NotFoundPage } from './NotFoundPage';

export const AdminPage: React.FC = () => {
  const { isAdmin, hasMfa, enrollAdminTotp, verifyAndEnrollTotp } = usePortalAuth();

  const [activeTab, setActiveTab] = useState<'invite' | 'project' | 'update' | 'file' | 'mfa'>('invite');
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Invite client state
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [generatedInviteLink, setGeneratedInviteLink] = useState('');
  const [inviting, setInviting] = useState(false);

  // Create project state
  const [projectName, setProjectName] = useState('');
  const [projectOwnerId, setProjectOwnerId] = useState('');
  const [clients, setClients] = useState<UserProfile[]>([]);
  const [creatingProject, setCreatingProject] = useState(false);

  // Post update state
  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [selectedProjectForUpdate, setSelectedProjectForUpdate] = useState('');
  const [updateTitle, setUpdateTitle] = useState('');
  const [updateBody, setUpdateBody] = useState('');
  const [postingUpdate, setPostingUpdate] = useState(false);

  // MFA enrollment state
  const [totpSecret, setTotpSecret] = useState<any>(null);
  const [totpQrUrl, setTotpQrUrl] = useState('');
  const [enrollmentCode, setEnrollmentCode] = useState('');
  const [enrolling, setEnrolling] = useState(false);

  const loadAdminData = async () => {
    if (!isAdmin) return;
    try {
      // Load clients
      const clientSnap = await getDocs(query(collection(db, 'profiles')));
      const clientList: UserProfile[] = [];
      clientSnap.forEach((d) => clientList.push({ ...(d.data() as UserProfile), ownerId: d.id }));
      setClients(clientList);
      if (clientList.length > 0 && !projectOwnerId) {
        setProjectOwnerId(clientList[0].ownerId);
      }

      // Load all projects
      const projSnap = await getDocs(query(collection(db, 'projects')));
      const projList: Project[] = [];
      projSnap.forEach((d) => projList.push({ id: d.id, ...(d.data() as any) }));
      setAllProjects(projList);
      if (projList.length > 0 && !selectedProjectForUpdate) {
        setSelectedProjectForUpdate(projList[0].id);
      }
    } catch (err) {
      console.error('Failed to load admin dataset', err);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin]);

  // If not admin, show generic not found page
  if (!isAdmin) {
    return <NotFoundPage />;
  }

  // Handle Invite Client
  const handleInviteClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviting(true);
    setStatusMsg(null);
    setGeneratedInviteLink('');

    try {
      const inviteFn = httpsCallable<{ email: string; fullName: string }, any>(
        functions,
        'inviteClient'
      );
      const res = await inviteFn({ email: inviteEmail, fullName: inviteName });
      setGeneratedInviteLink(res.data.setupLink);
      setStatusMsg({
        type: 'success',
        text: `Client ${inviteName} invited successfully! Send them the setup link below.`,
      });
      setInviteEmail('');
      setInviteName('');
      await loadAdminData();
    } catch (err: any) {
      const isFunctionsUnavailable =
        err?.code === 'functions/internal' ||
        err?.code === 'internal' ||
        err?.message?.includes('internal') ||
        err?.code === 'functions/not-found' ||
        err?.code === 'functions/unavailable';

      if (isFunctionsUnavailable) {
        setStatusMsg({
          type: 'error',
          text: 'Cloud Functions require the Firebase Blaze plan for in-browser cloud execution. On the free Spark plan, invite clients instantly from your terminal: npm run invite-client <email> [fullName]',
        });
      } else {
        setStatusMsg({
          type: 'error',
          text: err.message || 'Failed to dispatch client invitation.',
        });
      }
    } finally {
      setInviting(false);
    }
  };

  // Handle Create Project
  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectOwnerId || !projectName) return;
    setCreatingProject(true);
    setStatusMsg(null);

    try {
      const projectId = `proj-${Date.now().toString(36)}`;
      await setDoc(doc(db, 'projects', projectId), {
        ownerId: projectOwnerId,
        name: projectName,
        status: 'active',
        createdAt: new Date().toISOString(),
      });

      setStatusMsg({
        type: 'success',
        text: `Project "${projectName}" created successfully for client UID: ${projectOwnerId}.`,
      });
      setProjectName('');
      await loadAdminData();
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to create project.' });
    } finally {
      setCreatingProject(false);
    }
  };

  // Handle Post Update
  const handlePostUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectForUpdate || !updateTitle) return;
    setPostingUpdate(true);
    setStatusMsg(null);

    try {
      // Fetch target project to copy ownerId
      const projSnap = await getDoc(doc(db, 'projects', selectedProjectForUpdate));
      if (!projSnap.exists()) throw new Error('Selected project does not exist');
      const ownerId = projSnap.data()?.ownerId;

      const updateId = `up-${Date.now().toString(36)}`;
      await setDoc(doc(db, 'projects', selectedProjectForUpdate, 'updates', updateId), {
        ownerId, // ownerId copied from project per specifications
        title: updateTitle,
        body: updateBody,
        createdAt: new Date().toISOString(),
      });

      setStatusMsg({ type: 'success', text: `Update posted to project "${selectedProjectForUpdate}".` });
      setUpdateTitle('');
      setUpdateBody('');
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to post update.' });
    } finally {
      setPostingUpdate(false);
    }
  };

  // Start MFA enrollment
  const handleStartMfa = async () => {
    setStatusMsg(null);
    try {
      const { secret, qrCodeUrl } = await enrollAdminTotp();
      setTotpSecret(secret);
      setTotpQrUrl(qrCodeUrl);
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Could not initiate MFA setup.' });
    }
  };

  // Confirm MFA enrollment
  const handleConfirmMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnrolling(true);
    setStatusMsg(null);
    try {
      await verifyAndEnrollTotp(totpSecret, enrollmentCode);
      setStatusMsg({ type: 'success', text: 'Authenticator app enrolled successfully!' });
      setTotpSecret(null);
      setTotpQrUrl('');
      setEnrollmentCode('');
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Verification failed. Check the code and try again.' });
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '28px',
              fontWeight: 600,
              letterSpacing: '-0.02em',
            }}
          >
            Studio Administration
          </h1>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              backgroundColor: 'rgba(239, 68, 68, 0.15)',
              color: '#F87171',
              border: '1px solid rgba(239, 68, 68, 0.3)',
            }}
          >
            Admin Session
          </span>
        </div>
        <p style={{ color: 'var(--color-muted)', fontSize: '15px', marginTop: '6px' }}>
          Provision client accounts, manage projects, dispatch updates, and configure second-factor authentication.
        </p>
      </div>

      {!hasMfa && (
        <div
          style={{
            padding: '14px 18px',
            backgroundColor: 'rgba(234, 179, 8, 0.1)',
            border: '1px solid rgba(234, 179, 8, 0.3)',
            borderRadius: '10px',
            color: '#FACC15',
            fontSize: '13px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <strong>Notice:</strong> Second-factor authenticator enrollment is required for administrative security.
          </div>
          <button
            onClick={() => setActiveTab('mfa')}
            style={{
              backgroundColor: '#FACC15',
              color: '#000000',
              border: 'none',
              borderRadius: '6px',
              padding: '6px 12px',
              fontWeight: 600,
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            Enroll MFA Now
          </button>
        </div>
      )}

      {statusMsg && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '8px',
            fontSize: '14px',
            marginBottom: '20px',
            backgroundColor:
              statusMsg.type === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            border:
              statusMsg.type === 'success'
                ? '1px solid rgba(34, 197, 94, 0.3)'
                : '1px solid rgba(239, 68, 68, 0.3)',
            color: statusMsg.type === 'success' ? '#4ADE80' : '#F87171',
          }}
        >
          {statusMsg.text}
        </div>
      )}

      {/* Admin Tab Switcher */}
      <div
        className="admin-tab-switcher"
        style={{
          display: 'flex',
          gap: '8px',
          borderBottom: '1px solid var(--color-border)',
          paddingBottom: '12px',
          marginBottom: '28px',
          flexWrap: 'wrap',
        }}
      >
        {[
          { id: 'invite', label: '1. Invite Client' },
          { id: 'project', label: '2. Create Project' },
          { id: 'update', label: '3. Post Update' },
          { id: 'mfa', label: '4. Admin MFA Setup' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: activeTab === tab.id ? 'var(--color-violet)' : 'var(--color-surface)',
              color: activeTab === tab.id ? '#FFFFFF' : 'var(--color-muted)',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Invite Client */}
      {activeTab === 'invite' && (
        <div
          className="admin-form-card"
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: '16px',
            padding: '28px',
            maxWidth: '600px',
          }}
        >
          <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '6px' }}>
            Invite Client (Admin Callable Function)
          </h2>
          <p style={{ color: 'var(--color-muted)', fontSize: '13px', marginBottom: '20px' }}>
            Creates the user record, assigns <code>{'{ client: true }'}</code> custom claims, initializes their profile, and produces a one-time activation link.
          </p>

          <form onSubmit={handleInviteClient} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', marginBottom: '6px' }}>
                Client Full Name
              </label>
              <input
                type="text"
                required
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder="Jane Doe"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  backgroundColor: 'var(--color-midnight)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                  color: '#FFFFFF',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', marginBottom: '6px' }}>
                Client Email Address
              </label>
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="jane@clientfirm.com"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  backgroundColor: 'var(--color-midnight)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                  color: '#FFFFFF',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={inviting}
              className="btn-primary"
              style={{ width: '100%', padding: '12px', fontWeight: 600 }}
            >
              {inviting ? 'Generating client credentials...' : 'Generate Invitation'}
            </button>
          </form>

          {generatedInviteLink && (
            <div
              style={{
                marginTop: '24px',
                padding: '16px',
                backgroundColor: 'var(--color-midnight)',
                border: '1px solid var(--color-lavender)',
                borderRadius: '8px',
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-lavender)', marginBottom: '6px' }}>
                Password Setup Link Generated (Copy and send to client):
              </div>
              <input
                readOnly
                value={generatedInviteLink}
                onClick={(e) => (e.target as HTMLInputElement).select()}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '6px',
                  color: '#FFFFFF',
                  fontSize: '12px',
                }}
              />
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Create Project */}
      {activeTab === 'project' && (
        <div
          className="admin-form-card"
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: '16px',
            padding: '28px',
            maxWidth: '600px',
          }}
        >
          <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '6px' }}>
            Provision Client Project
          </h2>
          <p style={{ color: 'var(--color-muted)', fontSize: '13px', marginBottom: '20px' }}>
            Creates a project root under <code>projects/{'{projectId}'}</code> owned by the selected client.
          </p>

          <form onSubmit={handleCreateProject} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', marginBottom: '6px' }}>
                Select Client
              </label>
              <select
                value={projectOwnerId}
                onChange={(e) => setProjectOwnerId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  backgroundColor: 'var(--color-midnight)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                  color: '#FFFFFF',
                }}
              >
                {clients.map((c) => (
                  <option key={c.ownerId} value={c.ownerId}>
                    {c.fullName || c.email} ({c.ownerId.slice(0, 8)}...)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', marginBottom: '6px' }}>
                Project Name
              </label>
              <input
                type="text"
                required
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="Enterprise Web Application"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  backgroundColor: 'var(--color-midnight)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                  color: '#FFFFFF',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={creatingProject}
              className="btn-primary"
              style={{ width: '100%', padding: '12px', fontWeight: 600 }}
            >
              {creatingProject ? 'Creating project...' : 'Create Project'}
            </button>
          </form>
        </div>
      )}

      {/* Tab 3: Post Update */}
      {activeTab === 'update' && (
        <div
          className="admin-form-card"
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: '16px',
            padding: '28px',
            maxWidth: '600px',
          }}
        >
          <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '6px' }}>
            Post Project Update
          </h2>
          <p style={{ color: 'var(--color-muted)', fontSize: '13px', marginBottom: '20px' }}>
            Appends an engineering milestone to the client project. The <code>ownerId</code> is automatically copied to satisfy RLS rules.
          </p>

          <form onSubmit={handlePostUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', marginBottom: '6px' }}>
                Target Project
              </label>
              <select
                value={selectedProjectForUpdate}
                onChange={(e) => setSelectedProjectForUpdate(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  backgroundColor: 'var(--color-midnight)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                  color: '#FFFFFF',
                }}
              >
                {allProjects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (ID: {p.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', marginBottom: '6px' }}>
                Update Title
              </label>
              <input
                type="text"
                required
                value={updateTitle}
                onChange={(e) => setUpdateTitle(e.target.value)}
                placeholder="Backend architecture deployed to staging"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  backgroundColor: 'var(--color-midnight)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                  color: '#FFFFFF',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', marginBottom: '6px' }}>
                Update Notes / Details
              </label>
              <textarea
                rows={3}
                value={updateBody}
                onChange={(e) => setUpdateBody(e.target.value)}
                placeholder="Completed database migrations, API schema, and authentication hooks."
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  backgroundColor: 'var(--color-midnight)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                  color: '#FFFFFF',
                  fontFamily: 'inherit',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={postingUpdate}
              className="btn-primary"
              style={{ width: '100%', padding: '12px', fontWeight: 600 }}
            >
              {postingUpdate ? 'Publishing update...' : 'Publish Update'}
            </button>
          </form>
        </div>
      )}

      {/* Tab 4: Admin MFA Setup */}
      {activeTab === 'mfa' && (
        <div
          className="admin-form-card"
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: '16px',
            padding: '28px',
            maxWidth: '600px',
          }}
        >
          <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '6px' }}>
            Admin Authenticator App (TOTP MFA)
          </h2>
          <p style={{ color: 'var(--color-muted)', fontSize: '13px', marginBottom: '20px' }}>
            Enroll Google Authenticator, 1Password, or Authy to satisfy the <code>isAdmin()</code> second-factor requirement.
          </p>

          {!totpSecret ? (
            <div>
              <p style={{ fontSize: '14px', marginBottom: '16px' }}>
                Status: {hasMfa ? '✓ Second factor active on this session.' : '⚠️ No second factor enrolled yet.'}
              </p>
              <button
                type="button"
                onClick={handleStartMfa}
                className="btn-primary"
                style={{ padding: '12px 24px' }}
              >
                Enroll New Authenticator Factor
              </button>
            </div>
          ) : (
            <form onSubmit={handleConfirmMfa} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ textAlign: 'center', padding: '16px', backgroundColor: 'var(--color-midnight)', borderRadius: '8px' }}>
                <p style={{ fontSize: '13px', color: 'var(--color-muted)', marginBottom: '8px' }}>
                  Scan the QR code or use the manual configuration URI in your authenticator app:
                </p>
                {totpQrUrl && (
                  <div style={{ wordBreak: 'break-all', fontSize: '11px', color: 'var(--color-muted)', marginBottom: '12px', padding: '8px', backgroundColor: 'var(--color-surface)', borderRadius: '4px' }}>
                    {totpQrUrl}
                  </div>
                )}
                <div style={{ fontFamily: 'monospace', fontSize: '16px', color: 'var(--color-lavender)', marginBottom: '12px' }}>
                  Secret Key: {totpSecret.secretKey}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--color-muted)', marginBottom: '6px' }}>
                  Enter 6-Digit Code from App
                </label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={enrollmentCode}
                  onChange={(e) => setEnrollmentCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    backgroundColor: 'var(--color-midnight)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px',
                    color: '#FFFFFF',
                    textAlign: 'center',
                    fontSize: '18px',
                    letterSpacing: '0.2em',
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={enrolling || enrollmentCode.length !== 6}
                className="btn-primary"
                style={{ width: '100%', padding: '12px' }}
              >
                {enrolling ? 'Verifying...' : 'Verify and Activate MFA'}
              </button>
            </form>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 640px) {
          .admin-tab-switcher {
            flex-wrap: nowrap !important;
            overflow-x: auto !important;
            white-space: nowrap !important;
            padding-bottom: 8px !important;
            -webkit-overflow-scrolling: touch !important;
          }
          .admin-tab-switcher button {
            flex-shrink: 0 !important;
            padding: 8px 12px !important;
            font-size: 12px !important;
          }
          .admin-form-card {
            padding: 20px 16px !important;
          }
        }
      `}</style>
    </div>
  );
};
