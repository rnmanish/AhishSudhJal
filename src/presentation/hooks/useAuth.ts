'use client';

import { useCallback, useEffect, useState } from 'react';
import type { AuthUser } from '../../core/domain/entities/AuthUser';
import { useAuthService } from '../../infrastructure/di/AppProviders';

export interface UseAuthResult {
  readonly user: AuthUser | null;
  readonly isLoading: boolean;
  readonly error: string | null;
  readonly signInWithGoogle: () => Promise<void>;
  readonly signInWithMicrosoft: () => Promise<void>;
  readonly signOut: () => Promise<void>;
}

/**
 * Custom presentation hook providing reactive user authentication state
 * and OAuth triggers for Google and Microsoft (Azure) Sign-In.
 */
export function useAuth(): UseAuthResult {
  const authService = useAuthService();
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    // Fetch initial user state
    authService
      .getCurrentUser()
      .then((user) => {
        if (isMounted) {
          setCurrentUser(user);
          setIsLoading(false);
        }
      })
      .catch((error) => {
        if (isMounted) {
          const message =
            error instanceof Error
              ? error.message
              : 'Failed to retrieve authenticated user session.';
          setAuthError(message);
          setIsLoading(false);
        }
      });

    // Subscribe to auth state updates
    const unsubscribe = authService.onAuthStateChange((user) => {
      if (isMounted) {
        setCurrentUser(user);
        setIsLoading(false);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [authService]);

  const signInWithGoogle = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const result = await authService.signInWithOAuth('google');
      if (result.error) {
        setAuthError(result.error.message);
      } else if (result.url && typeof window !== 'undefined') {
        window.location.href = result.url;
      }
    } catch (unexpectedError) {
      const message =
        unexpectedError instanceof Error
          ? unexpectedError.message
          : 'Unexpected error during Google sign-in.';
      setAuthError(message);
    } finally {
      setIsLoading(false);
    }
  }, [authService]);

  const signInWithMicrosoft = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const result = await authService.signInWithOAuth('azure');
      if (result.error) {
        setAuthError(result.error.message);
      } else if (result.url && typeof window !== 'undefined') {
        window.location.href = result.url;
      }
    } catch (unexpectedError) {
      const message =
        unexpectedError instanceof Error
          ? unexpectedError.message
          : 'Unexpected error during Microsoft sign-in.';
      setAuthError(message);
    } finally {
      setIsLoading(false);
    }
  }, [authService]);

  const signOut = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const result = await authService.signOut();
      if (result.error) {
        setAuthError(result.error.message);
      } else {
        setCurrentUser(null);
      }
    } catch (unexpectedError) {
      const message =
        unexpectedError instanceof Error
          ? unexpectedError.message
          : 'Unexpected error during signOut.';
      setAuthError(message);
    } finally {
      setIsLoading(false);
    }
  }, [authService]);

  return {
    user: currentUser,
    isLoading,
    error: authError,
    signInWithGoogle,
    signInWithMicrosoft,
    signOut,
  };
}
