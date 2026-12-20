import type { MetadataRoute } from 'next';
import { getSiteBaseUrl } from '../infrastructure/config/site.config';

/**
 * Next.js Robots Route configuration.
 * Allows web search engine indexing and links to the comprehensive dynamic sitemap.
 */
export default function robots(): MetadataRoute.Robots {
  const siteBaseUrl = getSiteBaseUrl();

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/'],
    },
    sitemap: `${siteBaseUrl}/sitemap.xml`,
  };
}
