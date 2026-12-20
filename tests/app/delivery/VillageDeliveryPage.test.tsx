import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import VillageDeliveryPage, {
  generateStaticParams,
  generateMetadata,
  dynamicParams,
} from '../../../src/app/delivery/siwan/[village]/page';
import { VILLAGES } from '../../../src/infrastructure/config/villages.data';
import { getSiteBaseUrl } from '../../../src/infrastructure/config/site.config';
import {
  getTranslations,
  interpolate,
} from '../../../src/presentation/i18n/translations';

describe('Village Delivery Dynamic SEO Route (src/app/delivery/siwan/[village]/page.tsx)', () => {
  describe('Static Generation & Route Configuration (generateStaticParams & dynamicParams)', () => {
    it('should configure dynamicParams to false for strict 404 boundary', () => {
      expect(dynamicParams).toBe(false);
    });

    it('should generate static params for all 15 registered Siwan villages', () => {
      const generatedParams = generateStaticParams();

      expect(generatedParams).toHaveLength(15);
      expect(generatedParams).toHaveLength(VILLAGES.length);

      const generatedSlugs = generatedParams.map(
        (paramEntry) => paramEntry.village
      );

      const expectedSlugs: readonly string[] = [
        'sarsar',
        'puraina',
        'chhap',
        'nathu-chhap',
        'mohammadpur',
        'mirapur',
        'batrauli',
        'bishunpur',
        'amlori',
        'bansopali',
        'karanpura',
        'jafra',
        'pararia',
        'majhwa',
        'bishunpurwa',
      ];

      for (const expectedSlug of expectedSlugs) {
        expect(generatedSlugs).toContain(expectedSlug);
      }
    });

    it('should produce pure string slugs with no empty or undefined values', () => {
      const generatedParams = generateStaticParams();

      for (const paramEntry of generatedParams) {
        expect(typeof paramEntry.village).toBe('string');
        expect(paramEntry.village.length).toBeGreaterThan(0);
        expect(paramEntry.village.trim()).toBe(paramEntry.village);
      }
    });
  });

  describe('Programmatic SEO Metadata Generator (generateMetadata)', () => {
    it('should generate hyper-local Devanagari titles and descriptions for Sarsar plant location', () => {
      const pageMetadata = generateMetadata({
        params: { village: 'sarsar' },
      });

      expect(pageMetadata.title).toContain('सरसर');
      expect(pageMetadata.title).toContain('Sarsar');
      expect(pageMetadata.title).toContain('आशीष शुद्ध जल');
      expect(pageMetadata.description).toContain('सरसर');
      expect(pageMetadata.description).toContain('8235882384');
      const expectedBaseUrl = getSiteBaseUrl();
      expect(pageMetadata.alternates?.canonical).toBe(
        `${expectedBaseUrl}/delivery/siwan/sarsar`
      );
      expect(pageMetadata.openGraph?.url).toBe(
        `${expectedBaseUrl}/delivery/siwan/sarsar`
      );
    });

    it('should resolve uppercase and mixed-case village slugs gracefully', () => {
      const upperMetadata = generateMetadata({
        params: { village: 'SARSAR' },
      });
      const mixedMetadata = generateMetadata({
        params: { village: 'SarSar' },
      });

      expect(upperMetadata.title).toContain('सरसर');
      expect(mixedMetadata.title).toContain('सरसर');
    });

    it('should resolve hyphenated village slugs correctly', () => {
      const nathuChhapMetadata = generateMetadata({
        params: { village: 'nathu-chhap' },
      });

      expect(nathuChhapMetadata.title).toContain('नत्थू छाप');
      expect(nathuChhapMetadata.title).toContain('Nathu Chhap');
    });

    it('should generate correct metadata for remote villages like Bishunpurwa', () => {
      const pageMetadata = generateMetadata({
        params: { village: 'bishunpurwa' },
      });

      expect(pageMetadata.title).toContain('विशुनपुरवा');
      expect(pageMetadata.title).toContain('Bishunpurwa');
      expect(pageMetadata.description).toContain('7 किमी');
      expect(pageMetadata.description).toContain('2-3 घंटे');
      const expectedBaseUrl = getSiteBaseUrl();
      expect(pageMetadata.alternates?.canonical).toBe(
        `${expectedBaseUrl}/delivery/siwan/bishunpurwa`
      );
    });

    it('should return 404 fallback metadata for unknown village params', () => {
      const pageMetadata = generateMetadata({
        params: { village: 'unknown-village' },
      });

      expect(pageMetadata.title).toContain('404');
      expect(pageMetadata.title).toContain('गांव नहीं मिला');
    });

    it('should return 404 fallback metadata for empty or whitespace village params', () => {
      const emptyMetadata = generateMetadata({
        params: { village: '' },
      });
      const spacesMetadata = generateMetadata({
        params: { village: '   ' },
      });

      expect(emptyMetadata.title).toContain('404');
      expect(spacesMetadata.title).toContain('404');
    });
  });

  describe('Page Rendering & Content Verification', () => {
    it('should render complete village page with H1, SLA, distance, and contact CTAs for Sarsar', () => {
      const htmlMarkup = renderToStaticMarkup(
        React.createElement(VillageDeliveryPage, {
          params: { village: 'sarsar' },
        })
      );

      const translations = getTranslations('hi');
      const villageCopy = translations.villageDelivery;

      // 1. Breadcrumbs
      expect(htmlMarkup).toContain(villageCopy.breadcrumbHome);
      expect(htmlMarkup).toContain(villageCopy.breadcrumbCoverage);
      expect(htmlMarkup).toContain('सरसर (Sarsar)');

      // 2. Hero Heading & Badge
      expect(htmlMarkup).toContain(
        interpolate(villageCopy.heroTitle, {
          village: 'Sarsar',
          villageHindi: 'सरसर',
        })
      );
      expect(htmlMarkup).toContain(villageCopy.heroBadgePlant);
      expect(htmlMarkup).toContain('30 मिनट के भीतर (प्लांट)');

      // 3. CTAs
      expect(htmlMarkup).toContain('https://wa.me/918235882384');
      expect(htmlMarkup).toContain('tel:+918235882384');
      expect(htmlMarkup).toContain(villageCopy.whatsappOrderCta);

      // 4. Logistics Metrics
      expect(htmlMarkup).toContain(villageCopy.metricDistancePlant);
      expect(htmlMarkup).toContain('841226');
      expect(htmlMarkup).toContain(villageCopy.metricFreeDelivery);

      // 5. Product Catalog
      expect(htmlMarkup).toContain('20 लीटर नॉर्मल आरओ पानी जार');
      expect(htmlMarkup).toContain('20 लीटर ठंडा आरओ पानी जार');
      expect(htmlMarkup).toContain('पैकेज्ड पानी बोतल');
      expect(htmlMarkup).toContain('शादी, पार्टी और समारोह');

      // 6. Quality & Steps
      expect(htmlMarkup).toContain(villageCopy.standard1Title);
      expect(htmlMarkup).toContain(villageCopy.standard2Title);
      expect(htmlMarkup).toContain(villageCopy.standard3Title);
      expect(htmlMarkup).toContain(villageCopy.standard4Title);
      expect(htmlMarkup).toContain(
        interpolate(villageCopy.stepsTitle, {
          villageHindi: 'सरसर',
        })
      );

      // 7. 15-Village SEO Mesh
      expect(htmlMarkup).toContain(villageCopy.meshTitle);
      expect(htmlMarkup).toContain('/delivery/siwan/puraina');
      expect(htmlMarkup).toContain('/delivery/siwan/chhap');
      expect(htmlMarkup).toContain('/delivery/siwan/bishunpurwa');

      // 8. Structured Data JSON-LD Schemas
      expect(htmlMarkup).toContain('application/ld+json');
      expect(htmlMarkup).toContain('LocalBusiness');
      expect(htmlMarkup).toContain('BreadcrumbList');
    });

    it('should render correct distance and SLA badge for non-plant village Puraina', () => {
      const htmlMarkup = renderToStaticMarkup(
        React.createElement(VillageDeliveryPage, {
          params: { village: 'puraina' },
        })
      );

      const translations = getTranslations('hi');
      const villageCopy = translations.villageDelivery;

      expect(htmlMarkup).toContain(
        interpolate(villageCopy.heroTitle, {
          village: 'Puraina',
          villageHindi: 'पुरैना',
        })
      );
      expect(htmlMarkup).toContain('2.5 किमी');
      expect(htmlMarkup).toContain('1 घंटे के भीतर');
      expect(htmlMarkup).toContain('/delivery/siwan/sarsar');
    });

    it('should throw Next.js notFound error when an invalid village is requested', () => {
      expect(() => {
        renderToStaticMarkup(
          React.createElement(VillageDeliveryPage, {
            params: { village: 'non-existent-village' },
          })
        );
      }).toThrow('NEXT_NOT_FOUND');
    });
  });
});
