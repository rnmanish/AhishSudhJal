import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ContainerProvider } from '../../../src/infrastructure/di/AppProviders';
import { createAppContainer } from '../../../src/infrastructure/di/container';
import { useAuth } from '../../../src/presentation/hooks/useAuth';
import type { UseAuthResult } from '../../../src/presentation/hooks/useAuth';
import type {
  IAuthService,
  IAuthResult,
  IOAuthSignInResult,
  AuthStateChangeCallback,
  UnsubscribeAuthListener,
} from '../../../src/core/domain/repositories/IAuthService';
import { AuthUser } from '../../../src/core/domain/entities/AuthUser';

class MockTestAuthService implements IAuthService {
  public currentUser: AuthUser | null = null;
  public mockSignInError: Error | null = null;
  public mockSignOutError: Error | null = null;
  public signInProviderCall: string | null = null;
  public signOutCalled = false;

  public async signInWithOAuth(provider: 'google' | 'azure'): Promise<IOAuthSignInResult> {
    this.signInProviderCall = provider;
    if (this.mockSignInError) {
      return { url: null, error: this.mockSignInError };
    }
    this.currentUser = new AuthUser({
      id: `test-${provider}-id`,
      email: `${provider}@ashishsudhjal.com`,
      fullName: `Test ${provider}`,
      avatarUrl: null,
      provider,
    });
    return { url: null, error: null };
  }

  public async signOut(): Promise<IAuthResult> {
    this.signOutCalled = true;
    if (this.mockSignOutError) {
      return { error: this.mockSignOutError };
    }
    this.currentUser = null;
    return { error: null };
  }

  public async getCurrentUser(): Promise<AuthUser | null> {
    return this.currentUser;
  }

  public onAuthStateChange(listener: AuthStateChangeCallback): UnsubscribeAuthListener {
    listener(this.currentUser);
    return () => {};
  }
}

describe('useAuth Hook (src/presentation/hooks/useAuth.ts)', () => {
  it('should initialize and return auth state and action handlers', () => {
    const mockAuthService = new MockTestAuthService();
    const testContainer = createAppContainer({ authService: mockAuthService });
    let capturedHookState: UseAuthResult | null = null;

    function TestConsumerComponent(): JSX.Element {
      capturedHookState = useAuth();
      return React.createElement(
        'div',
        null,
        capturedHookState.user ? capturedHookState.user.getEmail() : 'anonymous'
      );
    }

    const html = renderToStaticMarkup(
      React.createElement(
        ContainerProvider,
        { container: testContainer },
        React.createElement(TestConsumerComponent)
      )
    );

    expect(html).toContain('anonymous');
    expect(capturedHookState).not.toBeNull();
    const hookState = capturedHookState as unknown as UseAuthResult;
    expect(hookState.user).toBeNull();
    expect(hookState.error).toBeNull();
    expect(typeof hookState.signInWithGoogle).toBe('function');
    expect(typeof hookState.signInWithMicrosoft).toBe('function');
    expect(typeof hookState.signOut).toBe('function');
  });

  it('should trigger Google sign-in through authService', async () => {
    const mockAuthService = new MockTestAuthService();
    const testContainer = createAppContainer({ authService: mockAuthService });
    let capturedHookState: UseAuthResult | null = null;

    function TestConsumerComponent(): JSX.Element {
      capturedHookState = useAuth();
      return React.createElement('div', null, 'rendered');
    }

    renderToStaticMarkup(
      React.createElement(
        ContainerProvider,
        { container: testContainer },
        React.createElement(TestConsumerComponent)
      )
    );

    const hookState = capturedHookState as unknown as UseAuthResult;
    await hookState.signInWithGoogle();

    expect(mockAuthService.signInProviderCall).toBe('google');
  });

  it('should trigger Microsoft sign-in through authService', async () => {
    const mockAuthService = new MockTestAuthService();
    const testContainer = createAppContainer({ authService: mockAuthService });
    let capturedHookState: UseAuthResult | null = null;

    function TestConsumerComponent(): JSX.Element {
      capturedHookState = useAuth();
      return React.createElement('div', null, 'rendered');
    }

    renderToStaticMarkup(
      React.createElement(
        ContainerProvider,
        { container: testContainer },
        React.createElement(TestConsumerComponent)
      )
    );

    const hookState = capturedHookState as unknown as UseAuthResult;
    await hookState.signInWithMicrosoft();

    expect(mockAuthService.signInProviderCall).toBe('azure');
  });

  it('should trigger signOut through authService', async () => {
    const mockAuthService = new MockTestAuthService();
    const testContainer = createAppContainer({ authService: mockAuthService });
    let capturedHookState: UseAuthResult | null = null;

    function TestConsumerComponent(): JSX.Element {
      capturedHookState = useAuth();
      return React.createElement('div', null, 'rendered');
    }

    renderToStaticMarkup(
      React.createElement(
        ContainerProvider,
        { container: testContainer },
        React.createElement(TestConsumerComponent)
      )
    );

    const hookState = capturedHookState as unknown as UseAuthResult;
    await hookState.signOut();

    expect(mockAuthService.signOutCalled).toBe(true);
  });
});
