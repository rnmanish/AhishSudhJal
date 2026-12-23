import React from 'react';
import type { Metadata } from 'next';
import { getSiteBaseUrl } from '../../infrastructure/config/site.config';
import { LegalPolicyView } from '../../presentation/components/legal/LegalPolicyView';
import { LanguageProvider } from '../../presentation/i18n/useLanguage';
import {
  findLegalPolicyBySlug,
  getTranslations,
} from '../../presentation/i18n/translations';

const hindiTranslations = getTranslations('hi');
const englishTranslations = getTranslations('en');
const hindiPolicy = findLegalPolicyBySlug(
  hindiTranslations.legalPolicies.items,
  'delivery-policy'
);
const englishPolicy = findLegalPolicyBySlug(
  englishTranslations.legalPolicies.items,
  'delivery-policy'
);
const siteBaseUrl = getSiteBaseUrl();

export const metadata: Metadata = {
  title: `${hindiPolicy.title} (${englishPolicy.title}) | ${englishTranslations.brand.name}`,
  description: englishPolicy.metaDescription,
  alternates: {
    canonical: `${siteBaseUrl}${englishPolicy.path}`,
  },
};

export default function DeliveryPolicyPage(): JSX.Element {
  return (
    <LanguageProvider>
      <LegalPolicyView policySlug="delivery-policy" />
    </LanguageProvider>
  );
}
