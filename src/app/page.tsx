'use client';

import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import dynamic from 'next/dynamic';
import type { Product } from '../core/domain/entities/Product';
import type { VillageCoverage } from '../core/domain/entities/VillageCoverage';
import { Header } from '../presentation/components/common/Header';
import { HeroSection } from '../presentation/components/hero/HeroSection';
import {
  LanguageContext,
  LanguageProvider,
} from '../presentation/i18n/useLanguage';

// Below-the-fold presentation modules with SSR pre-rendering & rural 3G chunk splitting
const DynamicProductGrid = dynamic(
  () =>
    import('../presentation/components/catalog/ProductGrid').then(
      (moduleExports) => moduleExports.ProductGrid
    ),
  { ssr: true }
);

const DynamicTdsAnalyzer = dynamic(
  () =>
    import('../presentation/components/tds-analyzer/TdsAnalyzer').then(
      (moduleExports) => moduleExports.TdsAnalyzer
    ),
  { ssr: true }
);

const DynamicBookingWizard = dynamic(
  () =>
    import('../presentation/components/wizard/BookingWizard').then(
      (moduleExports) => moduleExports.BookingWizard
    ),
  { ssr: true }
);

const DynamicVillageSearch = dynamic(
  () =>
    import('../presentation/components/map/VillageSearch').then(
      (moduleExports) => moduleExports.VillageSearch
    ),
  { ssr: true }
);

const DynamicPlantMapEmbed = dynamic(
  () =>
    import('../presentation/components/map/PlantMapEmbed').then(
      (moduleExports) => moduleExports.PlantMapEmbed
    ),
  { ssr: true }
);

const DynamicFooter = dynamic(
  () =>
    import('../presentation/components/common/Footer').then(
      (moduleExports) => moduleExports.Footer
    ),
  { ssr: true }
);

const landingPageStyles = `
  /* ==========================================================================
   * 1. Landing Page Root Architecture & Aquatic Atmosphere
   * ========================================================================== */
  .asj-landing-page {
    position: relative;
    width: 100%;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background-color: var(--color-bg-base, #030c1a);
    color: var(--color-text-primary, #f8fafc);
    overflow-x: hidden;
  }

  .asj-landing-page__top-anchor {
    position: absolute;
    top: 0;
    left: 0;
    width: 1px;
    height: 1px;
    opacity: 0;
    pointer-events: none;
    visibility: hidden;
  }

  .asj-landing-page__main {
    flex: 1 0 auto;
    width: 100%;
    display: flex;
    flex-direction: column;
  }

  /* ==========================================================================
   * 2. Responsive Scroll Anchors & Header Clearance
   * Accounts for sticky header height (64px) during smooth anchor jumps.
   * ========================================================================== */
  .asj-landing-page__section-anchor {
    position: relative;
    display: block;
    scroll-margin-top: 5rem;
    height: 0;
    width: 0;
    overflow: hidden;
    visibility: hidden;
    pointer-events: none;
  }

  .asj-landing-page__main > section {
    scroll-margin-top: 4.5rem;
  }

  @media (min-width: 768px) {
    .asj-landing-page__main > section {
      scroll-margin-top: 5rem;
    }
  }

  @media (min-width: 1024px) {
    .asj-landing-page__main > section {
      scroll-margin-top: 5.5rem;
    }
  }
`;

/**
 * Inner landing page content composing all presentation sections.
 * Consumes LanguageContext provided by LanguageProvider.
 */
function LandingPageView(): JSX.Element {
  const [activeSection, setActiveSection] = useState<string>('hero');

  // Smooth scroll handler for quick CTA jumps to booking section
  const handleScrollToBooking = useCallback((): void => {
    if (typeof window !== 'undefined') {
      const bookingElement = document.getElementById('booking');
      if (bookingElement) {
        bookingElement.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, []);

  // Smooth scroll handler for village coverage verification
  const handleScrollToCoverage = useCallback((): void => {
    if (typeof window !== 'undefined') {
      const coverageElement = document.getElementById('coverage');
      if (coverageElement) {
        coverageElement.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, []);

  // Handler for product card selection inside catalog grid
  const handleProductOrderClick = useCallback((_selectedProduct: Product): void => {
    handleScrollToBooking();
  }, [handleScrollToBooking]);

  const handleProductSelect = useCallback((_selectedProductId: string): void => {
    handleScrollToBooking();
  }, [handleScrollToBooking]);

  // Handler for village selection inside coverage search
  const handleVillageSelect = useCallback((_selectedVillage: VillageCoverage): void => {
    handleScrollToBooking();
  }, [handleScrollToBooking]);

  // Handler for expert water consultation CTA in TDS Analyzer
  const handleTdsConsultClick = useCallback((): void => {
    handleScrollToBooking();
  }, [handleScrollToBooking]);

  // Dynamic active section observer for sticky header navigation
  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return;
    }

    const sectionElements: HTMLElement[] = [
      document.getElementById('hero'),
      document.getElementById('products'),
      document.getElementById('tds-analyzer'),
      document.getElementById('booking'),
      document.getElementById('coverage'),
      document.getElementById('plant-location'),
    ].filter((sectionElement): sectionElement is HTMLElement => sectionElement !== null);

    if (sectionElements.length === 0) {
      return;
    }

    const observerCallback: IntersectionObserverCallback = (intersectionEntries) => {
      for (const intersectionEntry of intersectionEntries) {
        if (intersectionEntry.isIntersecting) {
          const entryElementId = intersectionEntry.target.id;
          if (entryElementId === 'tds-analyzer') {
            setActiveSection('tds-checker');
          } else if (entryElementId === 'plant-location') {
            setActiveSection('coverage');
          } else {
            setActiveSection(entryElementId);
          }
        }
      }
    };

    const observerConfig: IntersectionObserverInit = {
      root: null,
      rootMargin: '-20% 0px -65% 0px',
      threshold: 0,
    };

    const sectionObserver = new IntersectionObserver(observerCallback, observerConfig);

    for (const sectionElement of sectionElements) {
      sectionObserver.observe(sectionElement);
    }

    return () => {
      sectionObserver.disconnect();
    };
  }, []);

  const sectionAnchorElements = useMemo(() => {
    return (
      <div
        id="tds-checker"
        className="asj-landing-page__section-anchor"
        aria-hidden="true"
      />
    );
  }, []);

  return (
    <div id="top" className="asj-landing-page">
      <div className="asj-landing-page__top-anchor" aria-hidden="true" />
      <style>{landingPageStyles}</style>

      {/* 1. Header Navigation Bar (Sticky with Active Section Tracking) */}
      <Header activeSection={activeSection} />

      {/* 2. Main Landmark for Accessibility Skip Link */}
      <main id="main-content" className="asj-landing-page__main">
        {/* Section 1: Hero Section with Live Delivery Badge, CTAs & Stats */}
        <HeroSection
          onOrderClick={handleScrollToBooking}
          onCheckVillageClick={handleScrollToCoverage}
        />

        {/* Section 2: Pure Water Product Catalog & Guarantee Strip */}
        <DynamicProductGrid
          onOrderClick={handleProductOrderClick}
          onSelectProduct={handleProductSelect}
        />

        {/* Scroll anchor bridge for #tds-checker -> #tds-analyzer */}
        {sectionAnchorElements}

        {/* Section 3: Interactive Water Purity & TDS Safety Analyzer */}
        <DynamicTdsAnalyzer onConsultClick={handleTdsConsultClick} />

        {/* Section 4: 4-Step Interactive Booking Engine */}
        <DynamicBookingWizard />

        {/* Section 5: Siwan District Village Serviceability Checker */}
        <DynamicVillageSearch onVillageSelect={handleVillageSelect} />

        {/* Section 6: Sarsar Plant Facility Google Map Embed & Directions */}
        <DynamicPlantMapEmbed />
      </main>

      {/* 3. Comprehensive Trust Badges, Villages Directory & Footer */}
      <DynamicFooter />
    </div>
  );
}

/**
 * Landing Page Root Component.
 * Ensures LanguageProvider is initialized for all composed presentation modules.
 */
export default function HomePage(): JSX.Element {
  const existingLanguageContext = useContext(LanguageContext);

  if (existingLanguageContext) {
    return <LandingPageView />;
  }

  return (
    <LanguageProvider>
      <LandingPageView />
    </LanguageProvider>
  );
}
