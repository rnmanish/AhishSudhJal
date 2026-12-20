import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Droplets,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import type { VillageRecord } from '../../../../infrastructure/config/villages.data';
import { VILLAGES } from '../../../../infrastructure/config/villages.data';
import { getSiteBaseUrl } from '../../../../infrastructure/config/site.config';
import type { ProductRecord } from '../../../../infrastructure/config/products.data';
import { PRODUCTS } from '../../../../infrastructure/config/products.data';
import { Header } from '../../../../presentation/components/common/Header';
import { Footer } from '../../../../presentation/components/common/Footer';
import { LanguageProvider } from '../../../../presentation/i18n/useLanguage';
import {
  getTranslations,
  interpolate,
} from '../../../../presentation/i18n/translations';

export interface VillageDeliveryPageProps {
  readonly params: {
    readonly village: string;
  };
}

/**
 * Finds a village record from the centralized repository dataset by slug identifier.
 * Case-insensitive match against registered village slugs.
 */
function findVillageBySlug(villageSlug: string): VillageRecord | null {
  const normalizedSlug = villageSlug.trim().toLowerCase();
  if (!normalizedSlug) {
    return null;
  }
  const matchedVillage = VILLAGES.find(
    (villageRecord) => villageRecord.id.toLowerCase() === normalizedSlug
  );
  return matchedVillage ?? null;
}

/**
 * Static route parameter generator for Next.js 14 App Router.
 * Pre-renders all 15 Siwan villages at build time for instant 3G rural performance and zero SSR latency.
 */
export function generateStaticParams(): Array<{ village: string }> {
  return VILLAGES.map((villageRecord) => ({
    village: villageRecord.id,
  }));
}

/**
 * Strict route boundary enforcement.
 * Only pre-rendered villages defined in the centralized dataset are valid.
 */
export const dynamicParams = false;

/**
 * Generates programmatic search-engine-optimized metadata for each village route.
 * Rich Devanagari Hindi-first titles, hyper-local descriptions, OpenGraph, and canonical links.
 * All copy is sourced from the centralized i18n JSON dictionary.
 */
export function generateMetadata({
  params,
}: VillageDeliveryPageProps): Metadata {
  const translations = getTranslations('hi');
  const matchedVillage = findVillageBySlug(params.village);

  if (!matchedVillage) {
    return {
      title: translations.villageDelivery.notFoundTitle,
      description: translations.villageDelivery.notFoundDesc,
    };
  }

  const pageTitle = interpolate(translations.villageDelivery.metaTitle, {
    village: matchedVillage.name,
    villageHindi: matchedVillage.nameHindi,
  });

  const pageDescription = interpolate(
    translations.villageDelivery.metaDescription,
    {
      village: matchedVillage.name,
      villageHindi: matchedVillage.nameHindi,
      distance: matchedVillage.distanceKm,
      sla: matchedVillage.deliverySlaHindi,
      phone: translations.brand.hotlineNumber,
    }
  );

  const siteBaseUrl = getSiteBaseUrl();
  const canonicalUrl = `${siteBaseUrl}/delivery/siwan/${matchedVillage.id}`;

  return {
    title: pageTitle,
    description: pageDescription,
    keywords: [
      matchedVillage.name,
      matchedVillage.nameHindi,
      'सरसर',
      'सिवान',
      'आरओ पानी डिलीवरी',
      '20L पानी जार',
      'चिल्ड वाटर जार',
      'आशीष शुद्ध जल',
      'शुद्ध पेयजल सिवान',
      matchedVillage.pincode,
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url: canonicalUrl,
      siteName: 'Ashish Sudh Jal (आशीष शुद्ध जल)',
      locale: 'hi_IN',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description: pageDescription,
    },
  };
}

/**
 * Builds JSON-LD structured data for Google LocalBusiness and BreadcrumbList schemas.
 * Sourced directly from centralized JSON dictionaries.
 */
function buildVillageStructuredData(villageRecord: VillageRecord) {
  const translations = getTranslations('hi');
  const villageCopy = translations.villageDelivery;
  const siteBaseUrl = getSiteBaseUrl();
  const pageUrl = `${siteBaseUrl}/delivery/siwan/${villageRecord.id}`;

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: `आशीष शुद्ध जल - ${villageRecord.nameHindi} (${villageRecord.name}) डिलीवरी`,
    alternateName: `Ashish Sudh Jal - ${villageRecord.name} Water Delivery`,
    description: interpolate(villageCopy.metaDescription, {
      village: villageRecord.name,
      villageHindi: villageRecord.nameHindi,
      distance: villageRecord.distanceKm,
      sla: villageRecord.deliverySlaHindi,
      phone: translations.brand.hotlineNumber,
    }),
    url: pageUrl,
    telephone: translations.brand.hotline,
    priceRange: '₹25 - ₹30',
    address: {
      '@type': 'PostalAddress',
      streetAddress: translations.brand.plantAddress,
      addressLocality: 'Siwan',
      addressRegion: 'Bihar',
      postalCode: villageRecord.pincode,
      addressCountry: 'IN',
    },
    areaServed: {
      '@type': 'Place',
      name: `${villageRecord.nameHindi} (${villageRecord.name}), Siwan, Bihar`,
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: villageCopy.breadcrumbHome,
        item: `${siteBaseUrl}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: villageCopy.breadcrumbCoverage,
        item: `${siteBaseUrl}/#coverage`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: `${villageRecord.nameHindi} (${villageRecord.name})`,
        item: pageUrl,
      },
    ],
  };

  return {
    localBusinessSchema,
    breadcrumbSchema,
  };
}

const villagePageStyles = `
  /* ==========================================================================
   * 1. Village SEO Page Container & Atmospheric Background
   * ========================================================================== */
  .asj-village-page {
    position: relative;
    width: 100%;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background-color: var(--color-bg-base, #030c1a);
    color: var(--color-text-primary, #f8fafc);
    font-family: inherit;
    overflow-x: hidden;
  }

  .asj-village-page__main {
    flex: 1 0 auto;
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: 1.5rem 1rem 4rem;
  }

  @media (min-width: 768px) {
    .asj-village-page__main {
      padding: 2rem 1.5rem 5rem;
    }
  }

  /* ==========================================================================
   * 2. Breadcrumbs Navigation
   * ========================================================================== */
  .asj-village-page__breadcrumbs {
    margin-bottom: 2rem;
  }

  .asj-village-page__breadcrumbs-list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    list-style: none;
    margin: 0;
    padding: 0;
    font-size: 0.875rem;
  }

  .asj-village-page__breadcrumb-item {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }

  .asj-village-page__breadcrumb-link {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    color: var(--color-primary-400, #7dd3fc);
    text-decoration: none;
    transition: color var(--transition-fast, 150ms ease);
    min-height: var(--touch-target-min, 44px);
    padding: 0.25rem 0;
  }

  .asj-village-page__breadcrumb-link:hover {
    color: var(--color-accent-aqua, #00e5ff);
    text-decoration: underline;
  }

  .asj-village-page__breadcrumb-separator {
    color: var(--color-text-muted, #94a3b8);
    user-select: none;
  }

  .asj-village-page__breadcrumb-current {
    color: var(--color-text-secondary, #cbd5e1);
    font-weight: var(--font-weight-medium, 500);
  }

  /* ==========================================================================
   * 3. Village Hero Section
   * ========================================================================== */
  .asj-village-hero {
    position: relative;
    padding: 2rem 1.25rem;
    border-radius: var(--radius-xl, 24px);
    background: linear-gradient(135deg, rgba(13, 59, 102, 0.55) 0%, rgba(5, 19, 41, 0.85) 100%);
    border: 1px solid var(--color-border-medium, rgba(56, 189, 248, 0.28));
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.4), 0 0 20px rgba(14, 165, 233, 0.12);
    margin-bottom: 2.5rem;
    overflow: hidden;
  }

  @media (min-width: 768px) {
    .asj-village-hero {
      padding: 3rem 2.5rem;
    }
  }

  .asj-village-hero__badge-container {
    display: flex;
    flex-wrap: wrap;
    gap: 0.625rem;
    margin-bottom: 1.25rem;
  }

  .asj-village-hero__badge {
    display: inline-flex;
    align-items: center;
    gap: 0.4375rem;
    padding: 0.375rem 0.875rem;
    border-radius: var(--radius-full, 9999px);
    background: rgba(14, 165, 233, 0.16);
    border: 1px solid var(--color-primary-400, #7dd3fc);
    color: var(--color-primary-300, #bae6fd);
    font-size: 0.8125rem;
    font-weight: var(--font-weight-semibold, 600);
    letter-spacing: 0.02em;
  }

  .asj-village-hero__badge--plant {
    background: linear-gradient(135deg, rgba(14, 165, 233, 0.3) 0%, rgba(6, 182, 212, 0.25) 100%);
    border-color: var(--color-accent-aqua, #00e5ff);
    color: var(--color-accent-aqua, #00e5ff);
  }

  .asj-village-hero__title {
    font-size: 1.75rem;
    font-weight: var(--font-weight-extrabold, 800);
    line-height: 1.25;
    letter-spacing: -0.02em;
    color: var(--color-text-primary, #f8fafc);
    margin: 0 0 1rem 0;
  }

  @media (min-width: 768px) {
    .asj-village-hero__title {
      font-size: 2.5rem;
    }
  }

  .asj-village-hero__subtitle {
    font-size: 1rem;
    line-height: 1.6;
    color: var(--color-text-secondary, #cbd5e1);
    max-width: 820px;
    margin: 0 0 2rem 0;
  }

  @media (min-width: 768px) {
    .asj-village-hero__subtitle {
      font-size: 1.125rem;
    }
  }

  .asj-village-hero__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: center;
  }

  .asj-btn-whatsapp {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.625rem;
    min-height: var(--touch-target-min, 44px);
    padding: 0.75rem 1.5rem;
    border-radius: var(--radius-md, 12px);
    background-color: var(--color-whatsapp-primary, #25d366);
    color: var(--color-whatsapp-contrast-text, #03140a);
    font-size: 1rem;
    font-weight: var(--font-weight-bold, 700);
    text-decoration: none;
    box-shadow: 0 4px 16px rgba(37, 211, 102, 0.38);
    transition: background-color var(--transition-fast, 150ms ease),
                transform var(--transition-fast, 150ms ease);
  }

  .asj-btn-whatsapp:hover {
    background-color: var(--color-whatsapp-hover, #1ebd5b);
    color: var(--color-whatsapp-contrast-text, #03140a);
    transform: translateY(-2px);
    text-decoration: none;
  }

  .asj-btn-call {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.625rem;
    min-height: var(--touch-target-min, 44px);
    padding: 0.75rem 1.5rem;
    border-radius: var(--radius-md, 12px);
    background: rgba(10, 37, 64, 0.7);
    border: 1px solid var(--color-primary-400, #7dd3fc);
    color: var(--color-primary-200, #e0f2fe);
    font-size: 1rem;
    font-weight: var(--font-weight-semibold, 600);
    text-decoration: none;
    transition: background-color var(--transition-fast, 150ms ease),
                color var(--transition-fast, 150ms ease),
                transform var(--transition-fast, 150ms ease);
  }

  .asj-btn-call:hover {
    background: rgba(14, 165, 233, 0.22);
    color: #ffffff;
    transform: translateY(-2px);
    text-decoration: none;
  }

  /* ==========================================================================
   * 4. Logistics & Slabs Metric Grid
   * ========================================================================== */
  .asj-village-metrics {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1rem;
    margin-bottom: 3.5rem;
  }

  @media (min-width: 640px) {
    .asj-village-metrics {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  @media (min-width: 1024px) {
    .asj-village-metrics {
      grid-template-columns: repeat(4, 1fr);
    }
  }

  .asj-metric-card {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
    padding: 1.25rem;
    border-radius: var(--radius-lg, 16px);
    background-color: var(--color-bg-card, rgba(13, 59, 102, 0.45));
    border: 1px solid var(--color-border-subtle, rgba(56, 189, 248, 0.18));
    backdrop-filter: blur(var(--glass-blur-sm, 6px));
  }

  .asj-metric-icon-box {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    flex-shrink: 0;
    border-radius: var(--radius-md, 12px);
    background: rgba(14, 165, 233, 0.16);
    border: 1px solid var(--color-border-medium, rgba(56, 189, 248, 0.28));
    color: var(--color-accent-aqua, #00e5ff);
  }

  .asj-metric-body {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .asj-metric-label {
    font-size: 0.8125rem;
    font-weight: var(--font-weight-medium, 500);
    color: var(--color-text-muted, #94a3b8);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .asj-metric-value {
    font-size: 1.125rem;
    font-weight: var(--font-weight-bold, 700);
    color: var(--color-text-primary, #f8fafc);
  }

  /* ==========================================================================
   * 5. Section Headers
   * ========================================================================== */
  .asj-section-header {
    text-align: center;
    margin-bottom: 2rem;
  }

  .asj-section-badge {
    display: inline-block;
    font-size: 0.8125rem;
    font-weight: var(--font-weight-semibold, 600);
    color: var(--color-primary-400, #7dd3fc);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    margin-bottom: 0.5rem;
  }

  .asj-section-title {
    font-size: 1.5rem;
    font-weight: var(--font-weight-bold, 700);
    color: var(--color-text-primary, #f8fafc);
    letter-spacing: -0.015em;
    margin: 0 0 0.5rem 0;
  }

  @media (min-width: 768px) {
    .asj-section-title {
      font-size: 2rem;
    }
  }

  .asj-section-subtitle {
    font-size: 0.9375rem;
    color: var(--color-text-secondary, #cbd5e1);
    max-width: 680px;
    margin: 0 auto;
  }

  /* ==========================================================================
   * 6. Product Cards Grid
   * ========================================================================== */
  .asj-village-products {
    margin-bottom: 4rem;
  }

  .asj-products-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  @media (min-width: 768px) {
    .asj-products-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  .asj-product-card {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 1.75rem;
    border-radius: var(--radius-lg, 16px);
    background-color: var(--color-bg-card, rgba(13, 59, 102, 0.45));
    border: 1px solid var(--color-border-subtle, rgba(56, 189, 248, 0.18));
    backdrop-filter: blur(var(--glass-blur-sm, 6px));
    transition: transform var(--transition-fast, 150ms ease),
                border-color var(--transition-fast, 150ms ease);
  }

  .asj-product-card:hover {
    transform: translateY(-3px);
    border-color: var(--color-primary-400, #7dd3fc);
  }

  .asj-product-card__header {
    margin-bottom: 1rem;
  }

  .asj-product-card__title {
    font-size: 1.25rem;
    font-weight: var(--font-weight-bold, 700);
    color: var(--color-text-primary, #f8fafc);
    margin: 0 0 0.25rem 0;
  }

  .asj-product-card__subtitle {
    font-size: 0.8125rem;
    color: var(--color-primary-300, #bae6fd);
    margin: 0;
  }

  .asj-product-card__pricing {
    display: flex;
    align-items: baseline;
    gap: 0.75rem;
    margin-bottom: 1rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--color-border-subtle, rgba(56, 189, 248, 0.14));
  }

  .asj-product-card__price-main {
    font-size: 2rem;
    font-weight: var(--font-weight-extrabold, 800);
    color: var(--color-accent-aqua, #00e5ff);
  }

  .asj-product-card__price-unit {
    font-size: 0.875rem;
    color: var(--color-text-muted, #94a3b8);
  }

  .asj-product-card__badges {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
    margin-bottom: 1.25rem;
  }

  .asj-badge-discount {
    display: inline-block;
    padding: 0.25rem 0.5rem;
    border-radius: var(--radius-xs, 4px);
    background-color: rgba(16, 185, 129, 0.18);
    border: 1px solid rgba(16, 185, 129, 0.35);
    color: var(--color-status-success-light, #34d399);
    font-size: 0.75rem;
    font-weight: var(--font-weight-semibold, 600);
  }

  .asj-badge-deposit {
    display: inline-block;
    padding: 0.25rem 0.5rem;
    border-radius: var(--radius-xs, 4px);
    background-color: rgba(56, 189, 248, 0.12);
    border: 1px solid var(--color-border-subtle, rgba(56, 189, 248, 0.18));
    color: var(--color-primary-300, #bae6fd);
    font-size: 0.75rem;
  }

  .asj-product-card__desc {
    font-size: 0.9375rem;
    color: var(--color-text-secondary, #cbd5e1);
    line-height: 1.5;
    margin: 0 0 1.5rem 0;
  }

  .asj-product-card__cta {
    width: 100%;
    margin-top: auto;
  }

  /* ==========================================================================
   * 7. Purity Standards Grid
   * ========================================================================== */
  .asj-village-standards {
    margin-bottom: 4rem;
  }

  .asj-standards-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.25rem;
  }

  @media (min-width: 640px) {
    .asj-standards-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  @media (min-width: 1024px) {
    .asj-standards-grid {
      grid-template-columns: repeat(4, 1fr);
    }
  }

  .asj-standard-card {
    padding: 1.5rem;
    border-radius: var(--radius-lg, 16px);
    background: rgba(10, 37, 64, 0.45);
    border: 1px solid var(--color-border-subtle, rgba(56, 189, 248, 0.16));
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .asj-standard-card__icon {
    width: 40px;
    height: 40px;
    border-radius: var(--radius-md, 12px);
    background: rgba(14, 165, 233, 0.18);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--color-accent-aqua, #00e5ff);
  }

  .asj-standard-card__title {
    font-size: 1.0625rem;
    font-weight: var(--font-weight-bold, 700);
    color: var(--color-text-primary, #f8fafc);
    margin: 0;
  }

  .asj-standard-card__desc {
    font-size: 0.875rem;
    line-height: 1.5;
    color: var(--color-text-muted, #94a3b8);
    margin: 0;
  }

  /* ==========================================================================
   * 8. Steps & How It Works
   * ========================================================================== */
  .asj-village-steps {
    margin-bottom: 4rem;
  }

  .asj-steps-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  @media (min-width: 640px) {
    .asj-steps-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  @media (min-width: 1024px) {
    .asj-steps-grid {
      grid-template-columns: repeat(4, 1fr);
    }
  }

  .asj-step-card {
    position: relative;
    padding: 1.5rem;
    border-radius: var(--radius-lg, 16px);
    background-color: var(--color-bg-card, rgba(13, 59, 102, 0.45));
    border: 1px solid var(--color-border-subtle, rgba(56, 189, 248, 0.18));
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .asj-step-card__number {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: var(--radius-full, 9999px);
    background: linear-gradient(135deg, var(--color-primary-600, #0ea5e9) 0%, var(--color-accent-cyan, #06b6d4) 100%);
    color: #ffffff;
    font-size: 0.875rem;
    font-weight: var(--font-weight-bold, 700);
  }

  .asj-step-card__title {
    font-size: 1rem;
    font-weight: var(--font-weight-bold, 700);
    color: var(--color-text-primary, #f8fafc);
    margin: 0;
  }

  .asj-step-card__desc {
    font-size: 0.875rem;
    line-height: 1.45;
    color: var(--color-text-muted, #94a3b8);
    margin: 0;
  }

  /* ==========================================================================
   * 9. 15-Village Mesh Internal Linking
   * ========================================================================== */
  .asj-village-mesh {
    margin-bottom: 4rem;
    padding: 2.5rem 1.5rem;
    border-radius: var(--radius-xl, 24px);
    background: rgba(10, 37, 64, 0.4);
    border: 1px solid var(--color-border-subtle, rgba(56, 189, 248, 0.16));
  }

  .asj-mesh-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }

  @media (min-width: 640px) {
    .asj-mesh-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  @media (min-width: 1024px) {
    .asj-mesh-grid {
      grid-template-columns: repeat(3, 1fr);
    }
  }

  .asj-mesh-chip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    border-radius: var(--radius-md, 12px);
    background-color: var(--color-bg-card, rgba(13, 59, 102, 0.45));
    border: 1px solid var(--color-border-subtle, rgba(56, 189, 248, 0.18));
    color: var(--color-text-primary, #f8fafc);
    text-decoration: none;
    min-height: var(--touch-target-min, 44px);
    transition: background-color var(--transition-fast, 150ms ease),
                border-color var(--transition-fast, 150ms ease),
                transform var(--transition-fast, 150ms ease);
  }

  .asj-mesh-chip:hover {
    background-color: var(--color-bg-card-hover, rgba(13, 59, 102, 0.75));
    border-color: var(--color-primary-400, #7dd3fc);
    transform: translateY(-2px);
    text-decoration: none;
  }

  .asj-mesh-chip--active {
    background: linear-gradient(135deg, rgba(14, 165, 233, 0.3) 0%, rgba(6, 182, 212, 0.2) 100%);
    border-color: var(--color-primary-400, #7dd3fc);
    color: var(--color-accent-aqua, #00e5ff);
    font-weight: var(--font-weight-bold, 700);
    pointer-events: none;
  }

  .asj-mesh-chip__text {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
  }

  .asj-mesh-chip__name {
    font-size: 0.9375rem;
    font-weight: var(--font-weight-semibold, 600);
  }

  .asj-mesh-chip__sub {
    font-size: 0.75rem;
    color: var(--color-text-muted, #94a3b8);
  }

  .asj-mesh-chip__badge {
    font-size: 0.6875rem;
    padding: 0.1875rem 0.4375rem;
    border-radius: var(--radius-xs, 4px);
    background-color: rgba(56, 189, 248, 0.12);
    color: var(--color-primary-300, #bae6fd);
    white-space: nowrap;
  }

  /* ==========================================================================
   * 10. Interactive Tools Bridge
   * ========================================================================== */
  .asj-village-tools {
    margin-bottom: 2rem;
  }

  .asj-tools-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.25rem;
  }

  @media (min-width: 768px) {
    .asj-tools-grid {
      grid-template-columns: repeat(3, 1fr);
    }
  }

  .asj-tool-card {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 1.5rem;
    border-radius: var(--radius-lg, 16px);
    background: rgba(13, 59, 102, 0.35);
    border: 1px solid var(--color-border-subtle, rgba(56, 189, 248, 0.18));
    text-decoration: none;
    color: inherit;
    transition: transform var(--transition-fast, 150ms ease),
                border-color var(--transition-fast, 150ms ease);
    min-height: 180px;
  }

  .asj-tool-card:hover {
    transform: translateY(-2px);
    border-color: var(--color-primary-400, #7dd3fc);
    text-decoration: none;
  }

  .asj-tool-card__header {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 0.75rem;
  }

  .asj-tool-card__icon {
    color: var(--color-accent-aqua, #00e5ff);
  }

  .asj-tool-card__title {
    font-size: 1.0625rem;
    font-weight: var(--font-weight-bold, 700);
    color: var(--color-text-primary, #f8fafc);
    margin: 0;
  }

  .asj-tool-card__desc {
    font-size: 0.875rem;
    line-height: 1.45;
    color: var(--color-text-secondary, #cbd5e1);
    margin: 0 0 1rem 0;
  }

  .asj-tool-card__action {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    font-size: 0.8125rem;
    font-weight: var(--font-weight-semibold, 600);
    color: var(--color-primary-400, #7dd3fc);
  }
`;

/**
 * Programmatic Village SEO Delivery Page.
 * Dynamic Route: /delivery/siwan/[village]
 * Clean Architecture Layer 4 (Frameworks & App Router).
 * 100% of copy is retrieved from centralized JSON localization dictionaries.
 */
export default function VillageDeliveryPage({
  params,
}: VillageDeliveryPageProps): JSX.Element {
  const matchedVillage = findVillageBySlug(params.village);

  if (!matchedVillage) {
    notFound();
  }

  const translations = getTranslations('hi');
  const villageCopy = translations.villageDelivery;

  const { localBusinessSchema, breadcrumbSchema } =
    buildVillageStructuredData(matchedVillage);

  const whatsappHeroOrderMessage = interpolate(
    villageCopy.whatsappHeroMessage,
    {
      village: matchedVillage.name,
      villageHindi: matchedVillage.nameHindi,
    }
  );
  const whatsappHeroOrderUrl = `https://wa.me/918235882384?text=${encodeURIComponent(
    whatsappHeroOrderMessage
  )}`;
  const hotlineCallUrl = `tel:${translations.brand.hotline}`;

  // 1. Breadcrumbs Landmark
  const breadcrumbsElement = React.createElement(
    'nav',
    {
      'aria-label': villageCopy.breadcrumbCoverage,
      className: 'asj-village-page__breadcrumbs',
    },
    React.createElement(
      'ol',
      { className: 'asj-village-page__breadcrumbs-list' },
      React.createElement(
        'li',
        { className: 'asj-village-page__breadcrumb-item' },
        React.createElement(
          'a',
          { href: '/', className: 'asj-village-page__breadcrumb-link' },
          React.createElement(ArrowLeft, { size: 14, 'aria-hidden': true }),
          React.createElement('span', null, villageCopy.breadcrumbHome)
        ),
        React.createElement(
          'span',
          {
            className: 'asj-village-page__breadcrumb-separator',
            'aria-hidden': true,
          },
          '›'
        )
      ),
      React.createElement(
        'li',
        { className: 'asj-village-page__breadcrumb-item' },
        React.createElement(
          'a',
          { href: '/#coverage', className: 'asj-village-page__breadcrumb-link' },
          React.createElement('span', null, villageCopy.breadcrumbCoverage)
        ),
        React.createElement(
          'span',
          {
            className: 'asj-village-page__breadcrumb-separator',
            'aria-hidden': true,
          },
          '›'
        )
      ),
      React.createElement(
        'li',
        { className: 'asj-village-page__breadcrumb-item' },
        React.createElement(
          'span',
          {
            'aria-current': 'page',
            className: 'asj-village-page__breadcrumb-current',
          },
          `${matchedVillage.nameHindi} (${matchedVillage.name})`
        )
      )
    )
  );

  // 2. Hero Section for Target Village
  const heroBadgePlant = matchedVillage.isPlantLocation
    ? React.createElement(
      'span',
      { className: 'asj-village-hero__badge asj-village-hero__badge--plant' },
      React.createElement(MapPin, { size: 14, 'aria-hidden': true }),
      React.createElement('span', null, villageCopy.heroBadgePlant)
    )
    : React.createElement(
      'span',
      { className: 'asj-village-hero__badge' },
      React.createElement(MapPin, { size: 14, 'aria-hidden': true }),
      React.createElement(
        'span',
        null,
        interpolate(villageCopy.heroBadgeArea, {
          distance: matchedVillage.distanceKm,
        })
      )
    );

  const heroSectionElement = React.createElement(
    'section',
    {
      'aria-labelledby': 'village-hero-heading',
      className: 'asj-village-hero',
    },
    React.createElement(
      'div',
      { className: 'asj-village-hero__badge-container' },
      heroBadgePlant,
      React.createElement(
        'span',
        { className: 'asj-village-hero__badge' },
        React.createElement(Clock, { size: 14, 'aria-hidden': true }),
        React.createElement(
          'span',
          null,
          interpolate(villageCopy.heroBadgeSla, {
            sla: matchedVillage.deliverySlaHindi,
          })
        )
      )
    ),
    React.createElement(
      'h1',
      { id: 'village-hero-heading', className: 'asj-village-hero__title' },
      interpolate(villageCopy.heroTitle, {
        village: matchedVillage.name,
        villageHindi: matchedVillage.nameHindi,
      })
    ),
    React.createElement(
      'p',
      { className: 'asj-village-hero__subtitle' },
      villageCopy.heroSubtitle
    ),
    React.createElement(
      'div',
      { className: 'asj-village-hero__actions' },
      React.createElement(
        'a',
        {
          href: whatsappHeroOrderUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
          className: 'asj-btn-whatsapp',
        },
        React.createElement(MessageCircle, { size: 20, 'aria-hidden': true }),
        React.createElement('span', null, villageCopy.whatsappOrderCta)
      ),
      React.createElement(
        'a',
        { href: hotlineCallUrl, className: 'asj-btn-call' },
        React.createElement(Phone, { size: 18, 'aria-hidden': true }),
        React.createElement(
          'span',
          null,
          interpolate(villageCopy.callHotlineCta, {
            phone: translations.brand.hotlineNumber,
          })
        )
      )
    )
  );

  // 3. Logistics & Delivery Slabs (Key Facts Grid)
  const metricsSectionElement = React.createElement(
    'section',
    {
      'aria-label': villageCopy.metricSlaLabel,
      className: 'asj-village-metrics',
    },
    React.createElement(
      'div',
      { className: 'asj-metric-card' },
      React.createElement(
        'div',
        { className: 'asj-metric-icon-box' },
        React.createElement(Clock, { size: 22, 'aria-hidden': true })
      ),
      React.createElement(
        'div',
        { className: 'asj-metric-body' },
        React.createElement(
          'span',
          { className: 'asj-metric-label' },
          villageCopy.metricSlaLabel
        ),
        React.createElement(
          'span',
          { className: 'asj-metric-value' },
          matchedVillage.deliverySlaHindi
        )
      )
    ),
    React.createElement(
      'div',
      { className: 'asj-metric-card' },
      React.createElement(
        'div',
        { className: 'asj-metric-icon-box' },
        React.createElement(Truck, { size: 22, 'aria-hidden': true })
      ),
      React.createElement(
        'div',
        { className: 'asj-metric-body' },
        React.createElement(
          'span',
          { className: 'asj-metric-label' },
          villageCopy.metricDistanceLabel
        ),
        React.createElement(
          'span',
          { className: 'asj-metric-value' },
          matchedVillage.distanceKm === 0
            ? villageCopy.metricDistancePlant
            : interpolate(villageCopy.metricDistanceKm, {
              distance: matchedVillage.distanceKm,
            })
        )
      )
    ),
    React.createElement(
      'div',
      { className: 'asj-metric-card' },
      React.createElement(
        'div',
        { className: 'asj-metric-icon-box' },
        React.createElement(MapPin, { size: 22, 'aria-hidden': true })
      ),
      React.createElement(
        'div',
        { className: 'asj-metric-body' },
        React.createElement(
          'span',
          { className: 'asj-metric-label' },
          villageCopy.metricPincodeLabel
        ),
        React.createElement(
          'span',
          { className: 'asj-metric-value' },
          matchedVillage.pincode
        )
      )
    ),
    React.createElement(
      'div',
      { className: 'asj-metric-card' },
      React.createElement(
        'div',
        { className: 'asj-metric-icon-box' },
        React.createElement(CheckCircle2, { size: 22, 'aria-hidden': true })
      ),
      React.createElement(
        'div',
        { className: 'asj-metric-body' },
        React.createElement(
          'span',
          { className: 'asj-metric-label' },
          villageCopy.metricFeeLabel
        ),
        React.createElement(
          'span',
          { className: 'asj-metric-value' },
          villageCopy.metricFreeDelivery
        )
      )
    )
  );

  // 4. Product Catalog for Target Village
  const productsSectionElement = React.createElement(
    'section',
    {
      id: 'products',
      'aria-labelledby': 'village-products-heading',
      className: 'asj-village-products',
    },
    React.createElement(
      'div',
      { className: 'asj-section-header' },
      React.createElement(
        'span',
        { className: 'asj-section-badge' },
        villageCopy.productsBadge
      ),
      React.createElement(
        'h2',
        { id: 'village-products-heading', className: 'asj-section-title' },
        interpolate(villageCopy.productsTitle, {
          villageHindi: matchedVillage.nameHindi,
        })
      ),
      React.createElement(
        'p',
        { className: 'asj-section-subtitle' },
        villageCopy.productsSubtitle
      )
    ),
    React.createElement(
      'div',
      { className: 'asj-products-grid' },
      PRODUCTS.map((productRecord: ProductRecord) => {
        const productWhatsappMessage = interpolate(
          villageCopy.whatsappProductMessage,
          {
            village: matchedVillage.name,
            villageHindi: matchedVillage.nameHindi,
            productName: productRecord.nameHindi,
          }
        );
        const productWhatsappUrl = `https://wa.me/918235882384?text=${encodeURIComponent(
          productWhatsappMessage
        )}`;

        return React.createElement(
          'article',
          { key: productRecord.id, className: 'asj-product-card' },
          React.createElement(
            'div',
            null,
            React.createElement(
              'div',
              { className: 'asj-product-card__header' },
              React.createElement(
                'h3',
                { className: 'asj-product-card__title' },
                productRecord.nameHindi
              ),
              React.createElement(
                'p',
                { className: 'asj-product-card__subtitle' },
                productRecord.name
              )
            ),
            React.createElement(
              'div',
              { className: 'asj-product-card__pricing' },
              React.createElement(
                'span',
                { className: 'asj-product-card__price-main' },
                `₹${productRecord.priceRs}`
              ),
              React.createElement(
                'span',
                { className: 'asj-product-card__price-unit' },
                interpolate(villageCopy.perUnitLabel, {
                  unit: productRecord.unit === 'jar' ? 'जार' : 'यूनिट',
                })
              )
            ),
            React.createElement(
              'div',
              { className: 'asj-product-card__badges' },
              productRecord.recurringDiscountRs > 0
                ? React.createElement(
                  'span',
                  { className: 'asj-badge-discount' },
                  interpolate(villageCopy.recurringBadge, {
                    price: productRecord.recurringPriceRs,
                    discount: productRecord.recurringDiscountRs,
                  })
                )
                : null,
              productRecord.depositRs > 0
                ? React.createElement(
                  'span',
                  { className: 'asj-badge-deposit' },
                  interpolate(villageCopy.depositBadgeFirstOrder, {
                    deposit: productRecord.depositRs,
                  })
                )
                : React.createElement(
                  'span',
                  { className: 'asj-badge-deposit' },
                  villageCopy.depositBadgeZero
                )
            ),
            React.createElement(
              'p',
              { className: 'asj-product-card__desc' },
              productRecord.descriptionHindi
            )
          ),
          React.createElement(
            'a',
            {
              href: productWhatsappUrl,
              target: '_blank',
              rel: 'noopener noreferrer',
              className: 'asj-btn-whatsapp asj-product-card__cta',
            },
            React.createElement(MessageCircle, {
              size: 18,
              'aria-hidden': true,
            }),
            React.createElement(
              'span',
              null,
              interpolate(villageCopy.orderInVillageCta, {
                villageHindi: matchedVillage.nameHindi,
              })
            )
          )
        );
      })
    )
  );

  // 5. BIS IS 10500 Quality & Purity Standards
  const standardsSectionElement = React.createElement(
    'section',
    {
      'aria-labelledby': 'village-purity-heading',
      className: 'asj-village-standards',
    },
    React.createElement(
      'div',
      { className: 'asj-section-header' },
      React.createElement(
        'span',
        { className: 'asj-section-badge' },
        villageCopy.standardsBadge
      ),
      React.createElement(
        'h2',
        { id: 'village-purity-heading', className: 'asj-section-title' },
        villageCopy.standardsTitle
      ),
      React.createElement(
        'p',
        { className: 'asj-section-subtitle' },
        villageCopy.standardsSubtitle
      )
    ),
    React.createElement(
      'div',
      { className: 'asj-standards-grid' },
      React.createElement(
        'div',
        { className: 'asj-standard-card' },
        React.createElement(
          'div',
          { className: 'asj-standard-card__icon' },
          React.createElement(ShieldCheck, { size: 24, 'aria-hidden': true })
        ),
        React.createElement(
          'h3',
          { className: 'asj-standard-card__title' },
          villageCopy.standard1Title
        ),
        React.createElement(
          'p',
          { className: 'asj-standard-card__desc' },
          villageCopy.standard1Desc
        )
      ),
      React.createElement(
        'div',
        { className: 'asj-standard-card' },
        React.createElement(
          'div',
          { className: 'asj-standard-card__icon' },
          React.createElement(Sparkles, { size: 24, 'aria-hidden': true })
        ),
        React.createElement(
          'h3',
          { className: 'asj-standard-card__title' },
          villageCopy.standard2Title
        ),
        React.createElement(
          'p',
          { className: 'asj-standard-card__desc' },
          villageCopy.standard2Desc
        )
      ),
      React.createElement(
        'div',
        { className: 'asj-standard-card' },
        React.createElement(
          'div',
          { className: 'asj-standard-card__icon' },
          React.createElement(Droplets, { size: 24, 'aria-hidden': true })
        ),
        React.createElement(
          'h3',
          { className: 'asj-standard-card__title' },
          villageCopy.standard3Title
        ),
        React.createElement(
          'p',
          { className: 'asj-standard-card__desc' },
          villageCopy.standard3Desc
        )
      ),
      React.createElement(
        'div',
        { className: 'asj-standard-card' },
        React.createElement(
          'div',
          { className: 'asj-standard-card__icon' },
          React.createElement(CheckCircle2, { size: 24, 'aria-hidden': true })
        ),
        React.createElement(
          'h3',
          { className: 'asj-standard-card__title' },
          villageCopy.standard4Title
        ),
        React.createElement(
          'p',
          { className: 'asj-standard-card__desc' },
          villageCopy.standard4Desc
        )
      )
    )
  );

  // 6. How Doorstep Delivery Works in Target Village
  const stepsSectionElement = React.createElement(
    'section',
    {
      'aria-labelledby': 'village-steps-heading',
      className: 'asj-village-steps',
    },
    React.createElement(
      'div',
      { className: 'asj-section-header' },
      React.createElement(
        'span',
        { className: 'asj-section-badge' },
        villageCopy.stepsBadge
      ),
      React.createElement(
        'h2',
        { id: 'village-steps-heading', className: 'asj-section-title' },
        interpolate(villageCopy.stepsTitle, {
          villageHindi: matchedVillage.nameHindi,
        })
      ),
      React.createElement(
        'p',
        { className: 'asj-section-subtitle' },
        villageCopy.stepsSubtitle
      )
    ),
    React.createElement(
      'div',
      { className: 'asj-steps-grid' },
      React.createElement(
        'div',
        { className: 'asj-step-card' },
        React.createElement('span', { className: 'asj-step-card__number' }, '1'),
        React.createElement(
          'h3',
          { className: 'asj-step-card__title' },
          villageCopy.step1Title
        ),
        React.createElement(
          'p',
          { className: 'asj-step-card__desc' },
          interpolate(villageCopy.step1Desc, {
            phone: translations.brand.hotlineNumber,
          })
        )
      ),
      React.createElement(
        'div',
        { className: 'asj-step-card' },
        React.createElement('span', { className: 'asj-step-card__number' }, '2'),
        React.createElement(
          'h3',
          { className: 'asj-step-card__title' },
          villageCopy.step2Title
        ),
        React.createElement(
          'p',
          { className: 'asj-step-card__desc' },
          interpolate(villageCopy.step2Desc, {
            villageHindi: matchedVillage.nameHindi,
          })
        )
      ),
      React.createElement(
        'div',
        { className: 'asj-step-card' },
        React.createElement('span', { className: 'asj-step-card__number' }, '3'),
        React.createElement(
          'h3',
          { className: 'asj-step-card__title' },
          interpolate(villageCopy.step3Title, {
            sla: matchedVillage.deliverySlaHindi,
          })
        ),
        React.createElement(
          'p',
          { className: 'asj-step-card__desc' },
          villageCopy.step3Desc
        )
      ),
      React.createElement(
        'div',
        { className: 'asj-step-card' },
        React.createElement('span', { className: 'asj-step-card__number' }, '4'),
        React.createElement(
          'h3',
          { className: 'asj-step-card__title' },
          villageCopy.step4Title
        ),
        React.createElement(
          'p',
          { className: 'asj-step-card__desc' },
          villageCopy.step4Desc
        )
      )
    )
  );

  // 7. Interactive Platform Tools Bridge
  const toolsSectionElement = React.createElement(
    'section',
    {
      'aria-labelledby': 'village-tools-heading',
      className: 'asj-village-tools',
    },
    React.createElement(
      'div',
      { className: 'asj-section-header' },
      React.createElement(
        'span',
        { className: 'asj-section-badge' },
        villageCopy.toolsBadge
      ),
      React.createElement(
        'h2',
        { id: 'village-tools-heading', className: 'asj-section-title' },
        villageCopy.toolsTitle
      ),
      React.createElement(
        'p',
        { className: 'asj-section-subtitle' },
        villageCopy.toolsSubtitle
      )
    ),
    React.createElement(
      'div',
      { className: 'asj-tools-grid' },
      React.createElement(
        'a',
        { href: '/#tds-checker', className: 'asj-tool-card' },
        React.createElement(
          'div',
          null,
          React.createElement(
            'div',
            { className: 'asj-tool-card__header' },
            React.createElement(Droplets, {
              size: 22,
              className: 'asj-tool-card__icon',
            }),
            React.createElement(
              'h3',
              { className: 'asj-tool-card__title' },
              villageCopy.toolTdsTitle
            )
          ),
          React.createElement(
            'p',
            { className: 'asj-tool-card__desc' },
            villageCopy.toolTdsDesc
          )
        ),
        React.createElement(
          'span',
          { className: 'asj-tool-card__action' },
          React.createElement('span', null, villageCopy.toolTdsAction),
          React.createElement(ExternalLink, { size: 14, 'aria-hidden': true })
        )
      ),
      React.createElement(
        'a',
        { href: '/#booking', className: 'asj-tool-card' },
        React.createElement(
          'div',
          null,
          React.createElement(
            'div',
            { className: 'asj-tool-card__header' },
            React.createElement(Sparkles, {
              size: 22,
              className: 'asj-tool-card__icon',
            }),
            React.createElement(
              'h3',
              { className: 'asj-tool-card__title' },
              villageCopy.toolEventTitle
            )
          ),
          React.createElement(
            'p',
            { className: 'asj-tool-card__desc' },
            villageCopy.toolEventDesc
          )
        ),
        React.createElement(
          'span',
          { className: 'asj-tool-card__action' },
          React.createElement('span', null, villageCopy.toolEventAction),
          React.createElement(ExternalLink, { size: 14, 'aria-hidden': true })
        )
      ),
      React.createElement(
        'a',
        { href: '/#coverage', className: 'asj-tool-card' },
        React.createElement(
          'div',
          null,
          React.createElement(
            'div',
            { className: 'asj-tool-card__header' },
            React.createElement(MapPin, {
              size: 22,
              className: 'asj-tool-card__icon',
            }),
            React.createElement(
              'h3',
              { className: 'asj-tool-card__title' },
              villageCopy.toolMapTitle
            )
          ),
          React.createElement(
            'p',
            { className: 'asj-tool-card__desc' },
            villageCopy.toolMapDesc
          )
        ),
        React.createElement(
          'span',
          { className: 'asj-tool-card__action' },
          React.createElement('span', null, villageCopy.toolMapAction),
          React.createElement(ExternalLink, { size: 14, 'aria-hidden': true })
        )
      )
    )
  );

  // 8. 15-Village Mesh Internal Linking
  const meshSectionElement = React.createElement(
    'section',
    {
      id: 'coverage',
      'aria-labelledby': 'village-mesh-heading',
      className: 'asj-village-mesh',
    },
    React.createElement(
      'div',
      { className: 'asj-section-header' },
      React.createElement(
        'span',
        { className: 'asj-section-badge' },
        villageCopy.meshBadge
      ),
      React.createElement(
        'h2',
        { id: 'village-mesh-heading', className: 'asj-section-title' },
        villageCopy.meshTitle
      ),
      React.createElement(
        'p',
        { className: 'asj-section-subtitle' },
        villageCopy.meshSubtitle
      )
    ),
    React.createElement(
      'div',
      { className: 'asj-mesh-grid' },
      VILLAGES.map((otherVillage: VillageRecord) => {
        const isCurrentVillage = otherVillage.id === matchedVillage.id;

        if (isCurrentVillage) {
          return React.createElement(
            'div',
            {
              key: otherVillage.id,
              className: 'asj-mesh-chip asj-mesh-chip--active',
              'aria-current': 'page',
            },
            React.createElement(
              'div',
              { className: 'asj-mesh-chip__text' },
              React.createElement(
                'span',
                { className: 'asj-mesh-chip__name' },
                `📍 ${otherVillage.nameHindi} (${otherVillage.name})`
              ),
              React.createElement(
                'span',
                { className: 'asj-mesh-chip__sub' },
                interpolate(villageCopy.meshCurrentBadge, {
                  distance: otherVillage.distanceKm,
                })
              )
            ),
            React.createElement(
              'span',
              { className: 'asj-mesh-chip__badge' },
              otherVillage.deliverySlaHindi
            )
          );
        }

        return React.createElement(
          'a',
          {
            key: otherVillage.id,
            href: `/delivery/siwan/${otherVillage.id}`,
            className: 'asj-mesh-chip',
            title: interpolate(villageCopy.meshTooltip, {
              village: otherVillage.name,
              villageHindi: otherVillage.nameHindi,
              sla: otherVillage.deliverySlaHindi,
            }),
          },
          React.createElement(
            'div',
            { className: 'asj-mesh-chip__text' },
            React.createElement(
              'span',
              { className: 'asj-mesh-chip__name' },
              `${otherVillage.nameHindi} (${otherVillage.name})`
            ),
            React.createElement(
              'span',
              { className: 'asj-mesh-chip__sub' },
              interpolate(villageCopy.meshDistanceBadge, {
                distance: otherVillage.distanceKm,
              })
            )
          ),
          React.createElement(
            'span',
            { className: 'asj-mesh-chip__badge' },
            otherVillage.deliverySlaHindi
          )
        );
      })
    )
  );

  // 9. Structured Data JSON-LD Schemas
  const structuredDataElements = [
    React.createElement('script', {
      key: 'ld-local-business',
      type: 'application/ld+json',
      dangerouslySetInnerHTML: {
        __html: JSON.stringify(localBusinessSchema),
      },
    }),
    React.createElement('script', {
      key: 'ld-breadcrumb-list',
      type: 'application/ld+json',
      dangerouslySetInnerHTML: {
        __html: JSON.stringify(breadcrumbSchema),
      },
    }),
  ];

  return React.createElement(
    LanguageProvider,
    null,
    React.createElement(
      'div',
      { id: 'top', className: 'asj-village-page' },
      React.createElement('style', null, villagePageStyles),
      React.createElement(Header, null),
      React.createElement(
        'main',
        { id: 'main-content', className: 'asj-village-page__main' },
        breadcrumbsElement,
        heroSectionElement,
        metricsSectionElement,
        productsSectionElement,
        standardsSectionElement,
        stepsSectionElement,
        toolsSectionElement,
        meshSectionElement,
        ...structuredDataElements
      ),
      React.createElement(Footer, null)
    )
  );
}
