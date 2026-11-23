import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { usePortalAuth } from '../AuthContext';
import type { Project, ProjectUpdate } from '../types';

export const OverviewPage: React.FC = () => {
  const { user, isAdmin } = usePortalAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [updates, setUpdates] = useState<Record<string, ProjectUpdate[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchProjectsAndUpdates = async () => {
      setLoading(true);
      try {
        // Query strictly enforces ownerId == user.uid for clients per rules
        const q = isAdmin
          ? query(collection(db, 'projects'))
          : query(collection(db, 'projects'), where('ownerId', '==', user.uid));

        const snap = await getDocs(q);
        const projs: Project[] = [];
        snap.forEach((d) => {
          projs.push({ id: d.id, ...(d.data() as any) });
        });
        setProjects(projs);

        // Fetch updates for each project
        const updatesMap: Record<string, ProjectUpdate[]> = {};
        for (const p of projs) {
          try {
            const upQ = isAdmin
              ? query(collection(db, 'projects', p.id, 'updates'))
              : query(
                  collection(db, 'projects', p.id, 'updates'),
                  where('ownerId', '==', user.uid)
                );
            const upSnap = await getDocs(upQ);
            const ups: ProjectUpdate[] = [];
            upSnap.forEach((ud) => ups.push({ id: ud.id, ...(ud.data() as any) }));
            updatesMap[p.id] = ups;
          } catch {
            // Silently skip if no updates
          }
        }
        setUpdates(updatesMap);
      } catch (err) {
        console.error('Failed to load projects', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProjectsAndUpdates();
  }, [user, isAdmin]);

  if (loading) {
    return (
      <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--color-muted)' }}>
        Loading projects & updates...
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <h1
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '28px',
            fontWeight: 600,
            letterSpacing: '-0.02em',
            marginBottom: '8px',
          }}
        >
          Project Overview
        </h1>
        <p style={{ color: 'var(--color-muted)', fontSize: '15px' }}>
          Real-time status, roadmap milestones, and engineering deliverables for your account.
        </p>
      </div>

      {projects.length === 0 ? (
        <div
          style={{
            padding: '48px 24px',
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: '12px',
            textAlign: 'center',
          }}
        >
          <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>
            No Active Projects
          </h3>
          <p style={{ color: 'var(--color-muted)', fontSize: '14px', maxWidth: '400px', margin: '0 auto' }}>
            Your engineering lead will create your project environment shortly. You will receive an update as soon as provisioning begins.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {projects.map((proj) => {
            const projUpdates = updates[proj.id] || [];
            return (
              <div
                key={proj.id}
                className="portal-project-card"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '16px',
                  padding: '28px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '16px',
                    flexWrap: 'wrap',
                    gap: '12px',
                  }}
                >
                  <div>
                    <span
                      style={{
                        fontSize: '11px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        color: 'var(--color-lavender)',
                        fontWeight: 600,
                      }}
                    >
                      Project ID: {proj.id}
                    </span>
                    <h2 style={{ fontSize: '22px', fontWeight: 600, marginTop: '4px' }}>
                      {proj.name}
                    </h2>
                  </div>
                  <span
                    style={{
                      padding: '6px 14px',
                      borderRadius: '999px',
                      fontSize: '12px',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      backgroundColor:
                        proj.status === 'completed'
                          ? 'rgba(34, 197, 94, 0.15)'
                          : 'rgba(157, 113, 232, 0.15)',
                      color:
                        proj.status === 'completed' ? '#4ADE80' : 'var(--color-lavender)',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    {proj.status || 'Active'}
                  </span>
                </div>

                <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '20px', marginTop: '16px' }}>
                  <h3
                    style={{
                      fontSize: '14px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      color: 'var(--color-muted)',
                      marginBottom: '16px',
                      fontWeight: 600,
                    }}
                  >
                    Engineering Updates ({projUpdates.length})
                  </h3>

                  {projUpdates.length === 0 ? (
                    <p style={{ color: 'var(--color-muted)', fontSize: '13px', fontStyle: 'italic' }}>
                      No updates posted for this project yet.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {projUpdates.map((up) => (
                        <div
                          key={up.id}
                          style={{
                            padding: '16px',
                            backgroundColor: 'var(--color-midnight)',
                            border: '1px solid var(--color-border)',
                            borderRadius: '8px',
                          }}
                        >
                          <div style={{ fontWeight: 600, fontSize: '15px', marginBottom: '6px' }}>
                            {up.title}
                          </div>
                          {up.body && (
                            <p style={{ color: 'var(--color-muted)', fontSize: '14px', lineHeight: 1.5 }}>
                              {up.body}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        @media (max-width: 600px) {
          .portal-project-card {
            padding: 20px 16px !important;
          }
        }
      `}</style>
    </div>
  );
};
