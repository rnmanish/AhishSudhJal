import type { MetadataRoute } from 'next';
import { VILLAGES } from '../infrastructure/config/villages.data';
import { hindiDict } from '../locales';
import { getSiteBaseUrl } from '../infrastructure/config/site.config';

/**
 * Dynamic Next.js Sitemap generator for Ashish Sudh Jal.
 * Generates canonical indexing entries for the root homepage and all 15 village delivery hubs.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteBaseUrl();
  const currentDate = new Date();

  // Root landing page entry
  const rootEntry: MetadataRoute.Sitemap[number] = {
    url: `${baseUrl}/`,
    lastModified: currentDate,
    changeFrequency: 'daily',
    priority: 1.0,
  };

  // Village landing pages entries for local SEO across Siwan district
  const villageEntries: MetadataRoute.Sitemap = VILLAGES.map((village) => ({
    url: `${baseUrl}/delivery/siwan/${village.id}`,
    lastModified: currentDate,
    changeFrequency: 'weekly',
    priority: village.isPlantLocation ? 0.9 : 0.8,
  }));

  // Legal & policy pages
  const legalEntries: MetadataRoute.Sitemap = hindiDict.legalPolicies.items.map(
    (policyRecord) => ({
      url: `${baseUrl}${policyRecord.path}`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.5,
    })
  );

  return [rootEntry, ...legalEntries, ...villageEntries];
}
