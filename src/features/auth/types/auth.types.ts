export type UserRole = 'admin' | 'user';

export interface AuthUser {
  uid: string;
  email: string;
  role: UserRole;
  displayName?: string;
}

export interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
}
