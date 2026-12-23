import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import sitemap from '../../src/app/sitemap';
import robots from '../../src/app/robots';
import { VILLAGES } from '../../src/infrastructure/config/villages.data';
import { hindiDict } from '../../src/locales';
import { getSiteBaseUrl } from '../../src/infrastructure/config/site.config';

describe('Search Engine Optimization Routes (sitemap.ts & robots.ts)', () => {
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

  describe('sitemap() Route', () => {
    it('should generate a valid sitemap containing the root URL and all 15 village delivery landing pages', () => {
      const expectedBaseUrl = getSiteBaseUrl();
      expect(expectedBaseUrl).toBe('http://localhost:3000');

      const generatedSitemap = sitemap();

      // Total URLs = 1 (homepage) + 4 (legal policies) + 15 (villages) = 20 entries
      expect(generatedSitemap.length).toBe(
        1 + hindiDict.legalPolicies.items.length + VILLAGES.length
      );

        for (const policyRecord of hindiDict.legalPolicies.items) {
          const expectedPolicyUrl = `${expectedBaseUrl}${policyRecord.path}`;
          const policyEntry = generatedSitemap.find(
            (entry) => entry.url === expectedPolicyUrl
          );

          expect(policyEntry).toBeDefined();
          expect(policyEntry?.changeFrequency).toBe('monthly');
          expect(policyEntry?.priority).toBe(0.5);
          expect(policyEntry?.lastModified).toBeInstanceOf(Date);
        }

        const rootPage = generatedSitemap.find(
          (entry) => entry.url === `${expectedBaseUrl}/`
        );
        expect(rootPage).toBeDefined();
        expect(rootPage?.priority).toBe(1.0);
        expect(rootPage?.changeFrequency).toBe('daily');
        expect(rootPage?.lastModified).toBeInstanceOf(Date);

        // Verify every village is represented
        for (const village of VILLAGES) {
          const expectedUrl = `${expectedBaseUrl}/delivery/siwan/${village.id}`;
          const villagePage = generatedSitemap.find(
            (entry) => entry.url === expectedUrl
          );

          expect(villagePage).toBeDefined();
          expect(villagePage?.url).toBe(expectedUrl);
          expect(villagePage?.changeFrequency).toBe('weekly');
          expect(villagePage?.lastModified).toBeInstanceOf(Date);

          if (village.isPlantLocation) {
            expect(villagePage?.priority).toBe(0.9);
          } else {
            expect(villagePage?.priority).toBe(0.8);
          }
        }
      });

    it('should reflect Vercel production URL in sitemap entries when VERCEL_PROJECT_PRODUCTION_URL is set', () => {
      process.env.VERCEL_PROJECT_PRODUCTION_URL = 'my-water-app.vercel.app';

      const generatedSitemap = sitemap();
      const rootPage = generatedSitemap.find(
        (entry) => entry.url === 'https://my-water-app.vercel.app/'
      );

      expect(rootPage).toBeDefined();
    });
  });

  describe('robots() Route', () => {
    it('should configure permissive indexing and point to the sitemap XML', () => {
      const robotsConfig = robots();

      expect(robotsConfig.sitemap).toBe('http://localhost:3000/sitemap.xml');
      expect(robotsConfig.rules).toBeDefined();

      const rules = Array.isArray(robotsConfig.rules)
        ? robotsConfig.rules[0]
        : robotsConfig.rules;

      expect(rules?.userAgent).toBe('*');
      expect(rules?.allow).toBe('/');
      expect(rules?.disallow).toContain('/api/');
    });

    it('should point robots sitemap to NEXT_PUBLIC_SITE_URL when configured', () => {
      process.env.NEXT_PUBLIC_SITE_URL = 'https://water.example.com/';

      const robotsConfig = robots();

      expect(robotsConfig.sitemap).toBe('https://water.example.com/sitemap.xml');
    });
  });
});
