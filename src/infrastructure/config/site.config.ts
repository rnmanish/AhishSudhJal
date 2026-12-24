const DEFAULT_LOCAL_SITE_URL = 'http://localhost:3000';

export const PLANT_COORDINATES = {
  latitude: 26.29049143297901,
  longitude: 84.35292308730736,
} as const;

const plantCoordinatePair = `${PLANT_COORDINATES.latitude},${PLANT_COORDINATES.longitude}`;

export const PLANT_MAP_URLS = {
  embedUrl: `https://maps.google.com/maps?q=${plantCoordinatePair}&t=&z=15&ie=UTF8&iwloc=&output=embed`,
  directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${plantCoordinatePair}`,
  searchUrl: `https://www.google.com/maps/search/?api=1&query=${plantCoordinatePair}`,
} as const;

/**
 * Normalizes a raw URL or hostname string into a canonical origin without a trailing slash.
 * Returns null when the input is empty or cannot form a valid URL.
 */
function normalizeSiteUrl(rawCandidate: string | undefined): string | null {
  if (!rawCandidate) {
    return null;
  }

  const trimmedCandidate = rawCandidate.trim();
  if (trimmedCandidate.length === 0) {
    return null;
  }

  const withProtocol = /^https?:\/\//i.test(trimmedCandidate)
    ? trimmedCandidate
    : `https://${trimmedCandidate}`;

  const withoutTrailingSlashes = withProtocol.replace(/\/+$/, '');

  try {
    const parsedUrl = new URL(withoutTrailingSlashes);
    return parsedUrl.origin;
  } catch {
    return null;
  }
}

/**
 * Resolves the canonical base URL for metadata, sitemaps, robots.txt, and JSON-LD schemas.
 *
 * Resolution order:
 * 1. `NEXT_PUBLIC_SITE_URL` (explicit custom domain or environment override)
 * 2. `VERCEL_PROJECT_PRODUCTION_URL` (Vercel production domain hostname)
 * 3. `VERCEL_URL` (Vercel preview/branch deployment hostname)
 * 4. `http://localhost:3000` (local development fallback)
 */
export function getSiteBaseUrl(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
  ];

  for (const candidate of candidates) {
    const resolvedUrl = normalizeSiteUrl(candidate);
    if (resolvedUrl !== null) {
      return resolvedUrl;
    }
  }

  return DEFAULT_LOCAL_SITE_URL;
}
