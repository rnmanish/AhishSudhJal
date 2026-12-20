import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getSiteBaseUrl } from '../../../src/infrastructure/config/site.config';

describe('Site Base URL Configuration (site.config.ts)', () => {
  const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const originalVercelProdUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const originalVercelUrl = process.env.VERCEL_URL;

  beforeEach(() => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    delete process.env.VERCEL_URL;
  });

  afterEach(() => {
    if (originalSiteUrl === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
    }

    if (originalVercelProdUrl === undefined) {
      delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    } else {
      process.env.VERCEL_PROJECT_PRODUCTION_URL = originalVercelProdUrl;
    }

    if (originalVercelUrl === undefined) {
      delete process.env.VERCEL_URL;
    } else {
      process.env.VERCEL_URL = originalVercelUrl;
    }
  });

  it('should fall back to http://localhost:3000 when no environment variables are set', () => {
    expect(getSiteBaseUrl()).toBe('http://localhost:3000');
  });

  it('should prioritize NEXT_PUBLIC_SITE_URL over Vercel environment variables', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://custom.ashishsudhjal.in/';
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'ashishsudhjal.vercel.app';
    process.env.VERCEL_URL = 'ashishsudhjal-git-preview.vercel.app';

    expect(getSiteBaseUrl()).toBe('https://custom.ashishsudhjal.in');
  });

  it('should fall back to VERCEL_PROJECT_PRODUCTION_URL with https prefix when NEXT_PUBLIC_SITE_URL is unset', () => {
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'ashishsudhjal.vercel.app';
    process.env.VERCEL_URL = 'ashishsudhjal-git-preview.vercel.app';

    expect(getSiteBaseUrl()).toBe('https://ashishsudhjal.vercel.app');
  });

  it('should fall back to VERCEL_URL with https prefix on preview deployments', () => {
    process.env.VERCEL_URL = 'ashishsudhjal-git-preview.vercel.app';

    expect(getSiteBaseUrl()).toBe(
      'https://ashishsudhjal-git-preview.vercel.app'
    );
  });

  it('should trim whitespace, strip trailing slashes, and preserve http:// for local URLs', () => {
    process.env.NEXT_PUBLIC_SITE_URL = '  http://127.0.0.1:4000///  ';

    expect(getSiteBaseUrl()).toBe('http://127.0.0.1:4000');
  });

  it('should skip blank or invalid URL candidates and use the next valid fallback', () => {
    process.env.NEXT_PUBLIC_SITE_URL = '   ';
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'http://[invalid-host';
    process.env.VERCEL_URL = 'valid-preview.vercel.app';

    expect(getSiteBaseUrl()).toBe('https://valid-preview.vercel.app');
  });
});
