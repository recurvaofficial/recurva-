export interface UserProfile {
  ownerId: string;
  email: string;
  fullName: string;
  createdAt?: any;
}

export interface Project {
  id: string;
  ownerId: string;
  name: string;
  status: 'active' | 'in_progress' | 'review' | 'completed';
  createdAt?: any;
}

export interface ProjectUpdate {
  id: string;
  ownerId: string;
  title: string;
  body: string;
  createdAt?: any;
}

export interface PortalFile {
  id: string;
  ownerId: string;
  projectId: string;
  displayName: string;
  storagePath: string;
  size: number;
  type: string;
  createdAt?: any;
}

export type PortalTab = 'overview' | 'files' | 'admin';
