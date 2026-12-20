import type { SupabaseClient, User as SupabaseUser } from '@supabase/supabase-js';
import { createClient } from '@supabase/supabase-js';
import type {
  IAuthResult,
  IAuthService,
  IOAuthSignInResult,
  SupportedOAuthProvider,
  AuthStateChangeCallback,
  UnsubscribeAuthListener,
} from '../../core/domain/repositories/IAuthService';
import type { AuthProviderType } from '../../core/domain/entities/AuthUser';
import { AuthUser } from '../../core/domain/entities/AuthUser';

export interface SupabaseAuthServiceOptions {
  readonly client?: SupabaseClient;
  readonly supabaseUrl?: string;
  readonly supabaseAnonKey?: string;
  readonly supabasePublishableKey?: string;
  readonly enableMockFallback?: boolean;
}

/**
 * Minimal fallback WebSocket transport used in Node.js / test environments
 * where native WebSockets are absent and Supabase Realtime is not utilized.
 */
class NoopWebSocketTransport {
  public readonly CONNECTING = 0;
  public readonly OPEN = 1;
  public readonly CLOSING = 2;
  public readonly CLOSED = 3;
  public readonly readyState = 3;
  public readonly url = '';
  public readonly protocol = '';

  public onopen: ((event: Event) => unknown) | null = null;
  public onmessage: ((event: MessageEvent) => unknown) | null = null;
  public onclose: ((event: CloseEvent) => unknown) | null = null;
  public onerror: ((event: Event) => unknown) | null = null;

  public close(_code?: number, _reason?: string): void {
    // No-op for headless auth runtime
  }

  public send(_data: string | ArrayBufferLike | Blob | ArrayBufferView): void {
    // No-op for headless auth runtime
  }

  public addEventListener(_type: string, _listener: EventListener): void {
    // No-op for headless auth runtime
  }

  public removeEventListener(_type: string, _listener: EventListener): void {
    // No-op for headless auth runtime
  }
}

/**
 * Maps Supabase raw string provider into the domain AuthProviderType union.
 */
function normalizeProvider(rawProvider?: string): AuthProviderType {
  if (rawProvider === 'google') {
    return 'google';
  }
  if (rawProvider === 'azure') {
    return 'azure';
  }
  if (rawProvider === 'email') {
    return 'email';
  }
  return 'mock';
}

/**
 * Converts a Supabase SDK user representation into the pure domain AuthUser entity.
 */
function mapSupabaseUserToDomain(supabaseUser: SupabaseUser): AuthUser {
  const metadata = supabaseUser.user_metadata as Record<string, unknown> | undefined;
  const appMetadata = supabaseUser.app_metadata as Record<string, unknown> | undefined;

  const rawFullName = metadata?.full_name ?? metadata?.name;
  const fullName = typeof rawFullName === 'string' ? rawFullName : null;

  const rawAvatarUrl = metadata?.avatar_url ?? metadata?.picture;
  const avatarUrl = typeof rawAvatarUrl === 'string' ? rawAvatarUrl : null;

  const rawProvider = typeof appMetadata?.provider === 'string' ? appMetadata.provider : undefined;
  const provider = normalizeProvider(rawProvider);

  return new AuthUser({
    id: supabaseUser.id,
    email: supabaseUser.email ?? null,
    fullName,
    avatarUrl,
    provider,
  });
}

/**
 * Concrete implementation of IAuthService backed by Supabase Auth (GoTrue).
 * Supports Google Sign-In and Microsoft Sign-In (Azure provider).
 * Includes resilient development/offline mock fallback if credentials are unset.
 */
export class SupabaseAuthService implements IAuthService {
  private readonly supabaseClient: SupabaseClient | null;
  private readonly isMockMode: boolean;
  private mockUser: AuthUser | null = null;
  private readonly mockListeners: Set<AuthStateChangeCallback> = new Set();

  constructor(options: SupabaseAuthServiceOptions = {}) {
    if (options.client) {
      this.supabaseClient = options.client;
      this.isMockMode = false;
      return;
    }

    const resolvedUrl =
      options.supabaseUrl ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
    const resolvedApiKey =
      options.supabasePublishableKey ??
      options.supabaseAnonKey ??
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
      '';

    const hasValidConfig =
      resolvedUrl.trim().length > 0 && resolvedApiKey.trim().length > 0;

    if (hasValidConfig) {
      const isBrowserWebSocketAvailable = typeof WebSocket !== 'undefined';
      this.supabaseClient = createClient(resolvedUrl, resolvedApiKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
        realtime: isBrowserWebSocketAvailable
          ? undefined
          : {
              transport: NoopWebSocketTransport,
            },
      });
      this.isMockMode = false;
    } else {
      this.supabaseClient = null;
      this.isMockMode = options.enableMockFallback ?? true;
    }
  }

  public isUsingMockFallback(): boolean {
    return this.isMockMode;
  }

  public async signInWithOAuth(
    provider: SupportedOAuthProvider
  ): Promise<IOAuthSignInResult> {
    if (this.isMockMode || !this.supabaseClient) {
      const mockDisplayName =
        provider === 'google' ? 'Google Demo User' : 'Microsoft Demo User';
      const mockEmail =
        provider === 'google'
          ? 'demo.google@ashishsudhjal.com'
          : 'demo.msft@ashishsudhjal.com';

      this.mockUser = new AuthUser({
        id: `mock-user-${provider}-${Date.now()}`,
        email: mockEmail,
        fullName: mockDisplayName,
        avatarUrl: null,
        provider,
      });

      this.notifyMockListeners(this.mockUser);
      return { url: null, error: null };
    }

    try {
      const redirectUrl =
        typeof window !== 'undefined'
          ? `${window.location.origin}/`
          : undefined;

      const { data, error } = await this.supabaseClient.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: redirectUrl,
        },
      });

      if (error) {
        return { url: null, error: new Error(error.message) };
      }

      return { url: data.url, error: null };
    } catch (unexpectedError) {
      const errorMessage =
        unexpectedError instanceof Error
          ? unexpectedError.message
          : 'Unknown OAuth authentication error occurred.';
      return { url: null, error: new Error(errorMessage) };
    }
  }

  public async signOut(): Promise<IAuthResult> {
    if (this.isMockMode || !this.supabaseClient) {
      this.mockUser = null;
      this.notifyMockListeners(null);
      return { error: null };
    }

    try {
      const { error } = await this.supabaseClient.auth.signOut();
      if (error) {
        return { error: new Error(error.message) };
      }
      return { error: null };
    } catch (unexpectedError) {
      const errorMessage =
        unexpectedError instanceof Error
          ? unexpectedError.message
          : 'Unknown error occurred during signOut.';
      return { error: new Error(errorMessage) };
    }
  }

  public async getCurrentUser(): Promise<AuthUser | null> {
    if (this.isMockMode || !this.supabaseClient) {
      return this.mockUser;
    }

    try {
      const { data, error } = await this.supabaseClient.auth.getUser();
      if (error || !data.user) {
        return null;
      }
      return mapSupabaseUserToDomain(data.user);
    } catch {
      return null;
    }
  }

  public onAuthStateChange(
    listenerCallback: AuthStateChangeCallback
  ): UnsubscribeAuthListener {
    if (this.isMockMode || !this.supabaseClient) {
      this.mockListeners.add(listenerCallback);
      // Immediately notify listener of current state
      listenerCallback(this.mockUser);

      return () => {
        this.mockListeners.delete(listenerCallback);
      };
    }

    const {
      data: { subscription },
    } = this.supabaseClient.auth.onAuthStateChange((_event, session) => {
      const domainUser = session?.user
        ? mapSupabaseUserToDomain(session.user)
        : null;
      listenerCallback(domainUser);
    });

    return () => {
      subscription.unsubscribe();
    };
  }

  private notifyMockListeners(currentUser: AuthUser | null): void {
    this.mockListeners.forEach((listener) => {
      try {
        listener(currentUser);
      } catch (listenerError) {
        console.error('Error in mock auth state listener:', listenerError);
      }
    });
  }
}
