export enum UserRole {
  ADMIN = 'admin',
  STUDENT = 'student'
}

export interface UserProfile {
  uid: string;
  email: string;
  role: UserRole;
  displayName?: string;
}

export interface Subject {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  order: number;
}

export interface Lecture {
  id: string;
  subjectId: string;
  title: string;
  type?: 'video' | 'file' | 'both';
  description?: string;
  videoUrl: string;
  fileUrl?: string; // For downloadable materials
  fileSize?: string; // e.g., "5 MB", "120 KB"
  createdAt: any; // Firestore Timestamp
  updatedAt?: any;
  uploadedBy: string;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}
