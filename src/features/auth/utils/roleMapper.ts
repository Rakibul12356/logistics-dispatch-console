import { FirebaseError } from 'firebase/app';
import type { UserRole } from '../types/auth.types';
import { ROUTE_PATHS } from '@/routes/routePaths';

export const ADMIN_EMAIL = 'admin@dispatch.demo';
export const DRIVER_EMAIL = 'driver@dispatch.demo';

export function resolveRoleFromEmail(email: string | null | undefined): UserRole {
  const normalized = (email ?? '').trim().toLowerCase();
  if (normalized === ADMIN_EMAIL || normalized.startsWith('admin@')) {
    return 'admin';
  }
  return 'user';
}

export function getDefaultRouteForRole(role: UserRole): string {
  return role === 'admin' ? ROUTE_PATHS.ADMIN : ROUTE_PATHS.WORKSPACE;
}

export function getFirebaseAuthErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Invalid email or password. Please verify your credentials or use the demo helpers below.';
      case 'auth/invalid-email':
        return 'The email address format is invalid.';
      case 'auth/too-many-requests':
        return 'Too many failed sign-in attempts. Please wait a moment and try again.';
      case 'auth/network-request-failed':
        return 'Network error while contacting Firebase Authentication. Please check your connection.';
      default:
        return `Authentication failed (${error.code}).`;
    }
  }
  return error instanceof Error ? error.message : 'Unable to sign in. Please try again.';
}
