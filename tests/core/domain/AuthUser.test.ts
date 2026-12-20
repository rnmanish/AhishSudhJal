import { describe, it, expect } from 'vitest';
import { AuthUser } from '../../../src/core/domain/entities/AuthUser';

describe('AuthUser Domain Entity (src/core/domain/entities/AuthUser.ts)', () => {
  it('should instantiate an AuthUser with valid complete properties', () => {
    const user = new AuthUser({
      id: 'user-google-12345',
      email: 'customer@ashishsudhjal.com',
      fullName: 'Manish Kumar',
      avatarUrl: 'https://ashishsudhjal.vercel.app/avatars/user.jpg',
      provider: 'google',
    });

    expect(user.getId()).toBe('user-google-12345');
    expect(user.getEmail()).toBe('customer@ashishsudhjal.com');
    expect(user.getFullName()).toBe('Manish Kumar');
    expect(user.getAvatarUrl()).toBe('https://ashishsudhjal.vercel.app/avatars/user.jpg');
    expect(user.getProvider()).toBe('google');
  });

  it('should trim string values and handle null optional fields', () => {
    const user = new AuthUser({
      id: '   user-azure-67890   ',
      email: '  msft.user@ashishsudhjal.com  ',
      fullName: '  Ashish Verma  ',
      avatarUrl: null,
      provider: 'azure',
    });

    expect(user.getId()).toBe('user-azure-67890');
    expect(user.getEmail()).toBe('msft.user@ashishsudhjal.com');
    expect(user.getFullName()).toBe('Ashish Verma');
    expect(user.getAvatarUrl()).toBeNull();
    expect(user.getProvider()).toBe('azure');
  });

  it('should throw descriptive domain error when ID is empty or whitespace', () => {
    expect(() => {
      new AuthUser({
        id: '   ',
        email: 'test@ashishsudhjal.com',
        fullName: 'Test User',
        avatarUrl: null,
        provider: 'mock',
      });
    }).toThrow('AuthUser: user ID must not be empty.');
  });

  it('should throw descriptive domain error when email is non-null but whitespace', () => {
    expect(() => {
      new AuthUser({
        id: 'user-001',
        email: '   ',
        fullName: 'Test User',
        avatarUrl: null,
        provider: 'email',
      });
    }).toThrow('AuthUser: email when provided must not be an empty string.');
  });

  it('should correctly support all supported provider types', () => {
    const providers = ['google', 'azure', 'email', 'mock'] as const;

    for (const provider of providers) {
      const user = new AuthUser({
        id: `user-${provider}`,
        email: null,
        fullName: null,
        avatarUrl: null,
        provider,
      });

      expect(user.getProvider()).toBe(provider);
      expect(user.getEmail()).toBeNull();
      expect(user.getFullName()).toBeNull();
      expect(user.getAvatarUrl()).toBeNull();
    }
  });
});
