import React, { useEffect, useState, useRef } from 'react';
import { collection, query, where, getDocs, doc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getBlob } from 'firebase/storage';
import { httpsCallable } from 'firebase/functions';
import { db, storage, functions } from '../firebase';
import { usePortalAuth } from '../AuthContext';
import type { PortalFile, Project } from '../types';

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'application/zip',
  'application/x-zip-compressed',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export const FilesPage: React.FC = () => {
  const { user, isAdmin } = usePortalAuth();
  const [files, setFiles] = useState<PortalFile[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchFiles = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Query projects to let client select which project to associate files with
      const projQ = isAdmin
        ? query(collection(db, 'projects'))
        : query(collection(db, 'projects'), where('ownerId', '==', user.uid));
      const projSnap = await getDocs(projQ);
      const projs: Project[] = [];
      projSnap.forEach((d) => projs.push({ id: d.id, ...(d.data() as any) }));
      setProjects(projs);
      if (projs.length > 0 && !selectedProjectId) {
        setSelectedProjectId(projs[0].id);
      }

      // Query files strictly enforcing ownerId == user.uid for clients
      const fileQ = isAdmin
        ? query(collection(db, 'files'))
        : query(collection(db, 'files'), where('ownerId', '==', user.uid));
      const fileSnap = await getDocs(fileQ);
      const list: PortalFile[] = [];
      fileSnap.forEach((d) => list.push({ id: d.id, ...(d.data() as any) }));
      setFiles(list);
    } catch (err: any) {
      setError('Could not retrieve file inventory.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, [user, isAdmin]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile || !user) return;
    setError(null);

    // 1. Validate File Size
    if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
      setError(`File size (${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB) exceeds the 25 MB limit.`);
      return;
    }

    // 2. Validate MIME Type
    if (!ALLOWED_MIME_TYPES.includes(selectedFile.type)) {
      setError(
        'Invalid file format. Allowed formats: PDF (.pdf), PNG (.png), JPEG (.jpg), ZIP (.zip), and Word (.docx).'
      );
      return;
    }

    if (!selectedProjectId) {
      setError('Please select an active project before uploading files.');
      return;
    }

    setUploading(true);

    try {
      // 3. Generate randomized storage path (NEVER use user-supplied filename in storage path)
      const randomId = crypto.randomUUID();
      const ext = selectedFile.name.split('.').pop() || 'bin';
      const storagePath = `clientFiles/${user.uid}/${selectedProjectId}/${randomId}.${ext}`;

      const fileRef = ref(storage, storagePath);

      // Upload file to Firebase Storage
      await uploadBytes(fileRef, selectedFile, {
        contentType: selectedFile.type,
      });

      // 4. Save metadata document in Firestore files/{fileId}
      const fileId = crypto.randomUUID();
      await setDoc(doc(db, 'files', fileId), {
        ownerId: user.uid,
        projectId: selectedProjectId,
        displayName: selectedFile.name, // Display name kept securely in Firestore
        storagePath,
        size: selectedFile.size,
        type: selectedFile.type,
        createdAt: new Date().toISOString(),
      });

      if (fileInputRef.current) fileInputRef.current.value = '';
      await fetchFiles();
    } catch (err: any) {
      console.error('File upload error', err);
      setError('Upload failed. Please check permissions and file specifications.');
    } finally {
      setUploading(false);
    }
  };

  // Secure File Download via SDK getBlob (rules evaluated, no permanent getDownloadURL tokens)
  const handleDownload = async (file: PortalFile) => {
    setDownloadingId(file.id);
    setError(null);
    try {
      const storageRef = ref(storage, file.storagePath);
      // getBlob verifies Security Rules on the request
      const blob = await getBlob(storageRef);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.displayName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      // Fallback: request 60s signed URL from Cloud Function if direct blob fetch fails
      try {
        const getSignedUrlFn = httpsCallable<{ fileId: string }, { signedUrl: string }>(
          functions,
          'getSignedFileUrl'
        );
        const res = await getSignedUrlFn({ fileId: file.id });
        const a = document.createElement('a');
        a.href = res.data.signedUrl;
        a.download = file.displayName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } catch (callErr: any) {
        console.error('Download error', callErr);
        setError('Unable to download file. Access denied or link expired.');
      }
    } finally {
      setDownloadingId(null);
    }
  };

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
          My Files & Assets
        </h1>
        <p style={{ color: 'var(--color-muted)', fontSize: '15px' }}>
          Secure, isolated storage vault for your specifications, brand assets, and deliverables.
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

      {/* File Upload Panel */}
      <div
        className="file-vault-panel"
        style={{
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '32px',
        }}
      >
        <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>
          Upload Deliverable or Asset
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', alignItems: 'flex-end' }}>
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
              Assign to Project
            </label>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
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
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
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
              Choose File (PDF, PNG, JPG, ZIP, DOCX — Max 25 MB)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileUpload}
              disabled={uploading || projects.length === 0}
              accept=".pdf,.png,.jpg,.jpeg,.zip,.docx"
              style={{
                width: '100%',
                padding: '9px 12px',
                backgroundColor: 'var(--color-midnight)',
                border: '1px solid var(--color-border)',
                borderRadius: '8px',
                color: 'var(--color-muted)',
                fontSize: '13px',
              }}
            />
          </div>
        </div>

        {uploading && (
          <div style={{ marginTop: '12px', fontSize: '13px', color: 'var(--color-lavender)' }}>
            Encrypting and uploading file to private bucket...
          </div>
        )}
      </div>

      {/* Files List */}
      <div
        className="file-vault-panel"
        style={{
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: '16px',
          padding: '24px',
        }}
      >
        <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>
          File Repository ({files.length})
        </h2>

        {loading ? (
          <p style={{ color: 'var(--color-muted)', fontSize: '14px' }}>Loading files...</p>
        ) : files.length === 0 ? (
          <p style={{ color: 'var(--color-muted)', fontSize: '14px', fontStyle: 'italic' }}>
            No files stored in your vault yet.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {files.map((file) => (
              <div
                key={file.id}
                className="file-item-row"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 18px',
                  backgroundColor: 'var(--color-midnight)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '15px', color: '#FFFFFF', wordBreak: 'break-all' }}>
                    {file.displayName}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--color-muted)', marginTop: '2px' }}>
                    {(file.size / 1024).toFixed(1)} KB • {file.type || 'file'} • Project: {file.projectId}
                  </div>
                </div>

                <button
                  onClick={() => handleDownload(file)}
                  disabled={downloadingId === file.id}
                  className="btn-secondary file-download-btn"
                  style={{
                    padding: '8px 16px',
                    fontSize: '13px',
                    cursor: downloadingId === file.id ? 'not-allowed' : 'pointer',
                  }}
                >
                  {downloadingId === file.id ? 'Decrypting...' : 'Download'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        @media (max-width: 600px) {
          .file-vault-panel {
            padding: 18px 14px !important;
          }
          .file-item-row {
            padding: 12px 14px !important;
          }
          .file-download-btn {
            width: 100% !important;
            justify-content: center !important;
          }
        }
      `}</style>
    </div>
  );
};
