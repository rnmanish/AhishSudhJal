import type { AuthUser, AuthProviderType } from '../entities/AuthUser';

export type SupportedOAuthProvider = Extract<AuthProviderType, 'google' | 'azure'>;

export interface IAuthResult {
  readonly error: Error | null;
}

export interface IOAuthSignInResult {
  readonly url: string | null;
  readonly error: Error | null;
}

export type AuthStateChangeCallback = (authenticatedUser: AuthUser | null) => void;
export type UnsubscribeAuthListener = () => void;

/**
 * Core domain service interface for authentication operations.
 * Implemented by concrete infrastructure adapters such as SupabaseAuthService.
 */
export interface IAuthService {
  /**
   * Triggers an OAuth login flow for Google or Microsoft (Azure).
   */
  signInWithOAuth(provider: SupportedOAuthProvider): Promise<IOAuthSignInResult>;

  /**
   * Signs the current user out of their active session.
   */
  signOut(): Promise<IAuthResult>;

  /**
   * Fetches the current authenticated user session, if one exists.
   */
  getCurrentUser(): Promise<AuthUser | null>;

  /**
   * Subscribes to authentication state changes (sign-in, sign-out, token refresh).
   * Returns an unsubscribe callback for clean disposal.
   */
  onAuthStateChange(listenerCallback: AuthStateChangeCallback): UnsubscribeAuthListener;
}
