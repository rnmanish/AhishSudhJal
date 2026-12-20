/**
 * Supported authentication identity providers.
 */
export type AuthProviderType = 'google' | 'azure' | 'email' | 'mock';

export interface AuthUserProps {
  readonly id: string;
  readonly email: string | null;
  readonly fullName: string | null;
  readonly avatarUrl: string | null;
  readonly provider: AuthProviderType;
}

/**
 * Domain entity representing an authenticated user in Ashish Sudh Jal.
 * Enforces business invariants and immutability.
 */
export class AuthUser {
  private readonly userId: string;
  private readonly userEmail: string | null;
  private readonly userFullName: string | null;
  private readonly userAvatarUrl: string | null;
  private readonly authProvider: AuthProviderType;

  constructor(properties: AuthUserProps) {
    const trimmedId = properties.id.trim();
    if (trimmedId.length === 0) {
      throw new Error('AuthUser: user ID must not be empty.');
    }

    if (properties.email !== null) {
      const trimmedEmail = properties.email.trim();
      if (trimmedEmail.length === 0) {
        throw new Error('AuthUser: email when provided must not be an empty string.');
      }
      this.userEmail = trimmedEmail;
    } else {
      this.userEmail = null;
    }

    this.userId = trimmedId;
    this.userFullName = properties.fullName ? properties.fullName.trim() : null;
    this.userAvatarUrl = properties.avatarUrl ? properties.avatarUrl.trim() : null;
    this.authProvider = properties.provider;
  }

  public getId(): string {
    return this.userId;
  }

  public getEmail(): string | null {
    return this.userEmail;
  }

  public getFullName(): string | null {
    return this.userFullName;
  }

  public getAvatarUrl(): string | null {
    return this.userAvatarUrl;
  }

  public getProvider(): AuthProviderType {
    return this.authProvider;
  }
}
