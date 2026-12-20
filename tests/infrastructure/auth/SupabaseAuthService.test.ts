import { describe, it, expect, vi } from 'vitest';
import type { SupabaseClient, User as SupabaseUser } from '@supabase/supabase-js';
import { SupabaseAuthService } from '../../../src/infrastructure/auth/SupabaseAuthService';
import type { AuthUser } from '../../../src/core/domain/entities/AuthUser';

describe('SupabaseAuthService (src/infrastructure/auth/SupabaseAuthService.ts)', () => {
  describe('Resilient Development & Mock Fallback Mode', () => {
    it('should initialize in mock fallback mode when no credentials or client are provided', () => {
      const authService = new SupabaseAuthService({
        enableMockFallback: true,
      });

      expect(authService.isUsingMockFallback()).toBe(true);
    });

    it('should successfully simulate Google OAuth login in mock mode', async () => {
      const authService = new SupabaseAuthService({
        enableMockFallback: true,
      });

      const signInResult = await authService.signInWithOAuth('google');
      expect(signInResult.error).toBeNull();
      expect(signInResult.url).toBeNull();

      const user = await authService.getCurrentUser();
      expect(user).not.toBeNull();
      expect(user?.getProvider()).toBe('google');
      expect(user?.getEmail()).toBe('demo.google@ashishsudhjal.com');
      expect(user?.getFullName()).toBe('Google Demo User');
    });

    it('should successfully simulate Microsoft (Azure) OAuth login in mock mode', async () => {
      const authService = new SupabaseAuthService({
        enableMockFallback: true,
      });

      const signInResult = await authService.signInWithOAuth('azure');
      expect(signInResult.error).toBeNull();
      expect(signInResult.url).toBeNull();

      const user = await authService.getCurrentUser();
      expect(user).not.toBeNull();
      expect(user?.getProvider()).toBe('azure');
      expect(user?.getEmail()).toBe('demo.msft@ashishsudhjal.com');
      expect(user?.getFullName()).toBe('Microsoft Demo User');
    });

    it('should clear authenticated user session on signOut in mock mode', async () => {
      const authService = new SupabaseAuthService({
        enableMockFallback: true,
      });

      await authService.signInWithOAuth('google');
      const userBeforeSignOut = await authService.getCurrentUser();
      expect(userBeforeSignOut).not.toBeNull();

      const signOutResult = await authService.signOut();
      expect(signOutResult.error).toBeNull();

      const userAfterSignOut = await authService.getCurrentUser();
      expect(userAfterSignOut).toBeNull();
    });

    it('should notify auth state change listeners and unsubscribe properly in mock mode', async () => {
      const authService = new SupabaseAuthService({
        enableMockFallback: true,
      });

      const stateHistory: Array<AuthUser | null> = [];
      const unsubscribe = authService.onAuthStateChange((user) => {
        stateHistory.push(user);
      });

      // Initial subscription notification (currently null)
      expect(stateHistory).toHaveLength(1);
      expect(stateHistory[0]).toBeNull();

      // Sign in with Google
      await authService.signInWithOAuth('google');
      expect(stateHistory).toHaveLength(2);
      expect(stateHistory[1]?.getProvider()).toBe('google');

      // Sign out
      await authService.signOut();
      expect(stateHistory).toHaveLength(3);
      expect(stateHistory[2]).toBeNull();

      // Unsubscribe and confirm no further notifications
      unsubscribe();
      await authService.signInWithOAuth('azure');
      expect(stateHistory).toHaveLength(3);
    });
  });

  describe('Supabase Client Integration Mode', () => {
    it('should delegate signInWithOAuth to injected SupabaseClient', async () => {
      const mockSignInWithOAuth = vi.fn().mockResolvedValue({
        data: { url: 'https://supabase.co/auth/v1/authorize?provider=google' },
        error: null,
      });

      const mockClient = {
        auth: {
          signInWithOAuth: mockSignInWithOAuth,
          signOut: vi.fn(),
          getUser: vi.fn(),
          onAuthStateChange: vi.fn(),
        },
      } as unknown as SupabaseClient;

      const authService = new SupabaseAuthService({ client: mockClient });
      expect(authService.isUsingMockFallback()).toBe(false);

      const result = await authService.signInWithOAuth('google');
      expect(result.error).toBeNull();
      expect(result.url).toBe('https://supabase.co/auth/v1/authorize?provider=google');
      expect(mockSignInWithOAuth).toHaveBeenCalledWith(
        expect.objectContaining({
          provider: 'google',
        })
      );
    });

    it('should handle signInWithOAuth error from SupabaseClient', async () => {
      const mockSignInWithOAuth = vi.fn().mockResolvedValue({
        data: { url: null },
        error: { message: 'Provider disabled' },
      });

      const mockClient = {
        auth: {
          signInWithOAuth: mockSignInWithOAuth,
        },
      } as unknown as SupabaseClient;

      const authService = new SupabaseAuthService({ client: mockClient });
      const result = await authService.signInWithOAuth('azure');

      expect(result.url).toBeNull();
      expect(result.error).toBeInstanceOf(Error);
      expect(result.error?.message).toBe('Provider disabled');
    });

    it('should delegate signOut to injected SupabaseClient and handle errors', async () => {
      const mockSignOutSuccess = vi.fn().mockResolvedValue({ error: null });
      const successClient = {
        auth: { signOut: mockSignOutSuccess },
      } as unknown as SupabaseClient;

      const authService = new SupabaseAuthService({ client: successClient });
      const successResult = await authService.signOut();
      expect(successResult.error).toBeNull();
      expect(mockSignOutSuccess).toHaveBeenCalledTimes(1);

      const mockSignOutFail = vi.fn().mockResolvedValue({
        error: { message: 'Network failure' },
      });
      const failClient = {
        auth: { signOut: mockSignOutFail },
      } as unknown as SupabaseClient;

      const failService = new SupabaseAuthService({ client: failClient });
      const failResult = await failService.signOut();
      expect(failResult.error?.message).toBe('Network failure');
    });

    it('should map SupabaseUser to domain AuthUser entity with metadata', async () => {
      const fakeSupabaseUser: SupabaseUser = {
        id: 'supabase-user-789',
        app_metadata: { provider: 'google' },
        user_metadata: {
          name: 'Ashish Verma',
          avatar_url: 'https://googleusercontent.com/avatar.png',
        },
        aud: 'authenticated',
        created_at: '2026-11-28T00:00:00Z',
        email: 'ashish@ashishsudhjal.com',
      };

      const mockGetUser = vi.fn().mockResolvedValue({
        data: { user: fakeSupabaseUser },
        error: null,
      });

      const mockClient = {
        auth: { getUser: mockGetUser },
      } as unknown as SupabaseClient;

      const authService = new SupabaseAuthService({ client: mockClient });
      const user = await authService.getCurrentUser();

      expect(user).not.toBeNull();
      expect(user?.getId()).toBe('supabase-user-789');
      expect(user?.getEmail()).toBe('ashish@ashishsudhjal.com');
      expect(user?.getFullName()).toBe('Ashish Verma');
      expect(user?.getAvatarUrl()).toBe('https://googleusercontent.com/avatar.png');
      expect(user?.getProvider()).toBe('google');
    });

    it('should return null when getUser returns error or empty user', async () => {
      const mockGetUser = vi.fn().mockResolvedValue({
        data: { user: null },
        error: { message: 'Session expired' },
      });

      const mockClient = {
        auth: { getUser: mockGetUser },
      } as unknown as SupabaseClient;

      const authService = new SupabaseAuthService({ client: mockClient });
      const user = await authService.getCurrentUser();
      expect(user).toBeNull();
    });

    it('should handle onAuthStateChange subscription and unsubscription on SupabaseClient', () => {
      const mockUnsubscribe = vi.fn();
      let capturedCallback: ((event: string, session: { user?: SupabaseUser } | null) => void) | null = null;

      const mockOnAuthStateChange = vi.fn().mockImplementation((callback) => {
        capturedCallback = callback;
        return {
          data: {
            subscription: {
              unsubscribe: mockUnsubscribe,
            },
          },
        };
      });

      const mockClient = {
        auth: { onAuthStateChange: mockOnAuthStateChange },
      } as unknown as SupabaseClient;

      const authService = new SupabaseAuthService({ client: mockClient });
      let emittedUser: AuthUser | null = null;

      const unsubscribe = authService.onAuthStateChange((user) => {
        emittedUser = user;
      });

      expect(mockOnAuthStateChange).toHaveBeenCalledTimes(1);

      // Trigger callback from Supabase SDK
      if (capturedCallback) {
        const dummyUser: SupabaseUser = {
          id: 'user-event-1',
          app_metadata: { provider: 'azure' },
          user_metadata: { full_name: 'Microsoft User' },
          aud: 'authenticated',
          created_at: '2026-11-28T00:00:00Z',
          email: 'msft@ashishsudhjal.com',
        };
        (capturedCallback as any)('SIGNED_IN', { user: dummyUser });
      }

      expect(emittedUser).not.toBeNull();
      expect(emittedUser?.getId()).toBe('user-event-1');
      expect(emittedUser?.getProvider()).toBe('azure');

      unsubscribe();
      expect(mockUnsubscribe).toHaveBeenCalledTimes(1);
    });

    it('should initialize live client using supabasePublishableKey option without mock fallback', () => {
      const authService = new SupabaseAuthService({
        supabaseUrl: 'https://test-project.supabase.co',
        supabasePublishableKey: 'sb_publishable_test_token_123',
        enableMockFallback: true,
      });

      expect(authService.isUsingMockFallback()).toBe(false);
    });

    it('should resolve credentials from process.env NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', () => {
      const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const originalPublishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

      process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://env-project.supabase.co';
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_from_env_456';

      try {
        const authService = new SupabaseAuthService({
          enableMockFallback: true,
        });

        expect(authService.isUsingMockFallback()).toBe(false);
      } finally {
        if (originalUrl) {
          process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl;
        } else {
          delete process.env.NEXT_PUBLIC_SUPABASE_URL;
        }

        if (originalPublishable) {
          process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = originalPublishable;
        } else {
          delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
        }
      }
    });
  });
});
