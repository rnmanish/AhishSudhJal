import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { LegalPolicyView } from '../../../src/presentation/components/legal/LegalPolicyView';
import { LanguageProvider } from '../../../src/presentation/i18n/useLanguage';
import {
findLegalPolicyBySlug,
  getTranslations,
} from '../../../src/presentation/i18n/translations';
import type { LegalPolicySlug } from '../../../src/presentation/i18n/translations';

function escapeHtmlEntities(textValue: string): string {
  return textValue.replace(/&/g, '&amp;');
}

function renderPolicyWithLanguage(
  policySlug: LegalPolicySlug,
  languageOption: 'hi' | 'en'
): string {
  return renderToStaticMarkup(
    React.createElement(
      LanguageProvider,
      { initialLanguage: languageOption },
      React.createElement(LegalPolicyView, { policySlug })
    )
  );
}

describe('LegalPolicyView Component (src/presentation/components/legal/LegalPolicyView.tsx)', () => {
  it('should throw descriptive error when rendered outside LanguageProvider', () => {
    function NakedLegalConsumer(): JSX.Element {
      return React.createElement(LegalPolicyView, {
        policySlug: 'privacy-policy',
      });
    }

    expect(() =>
      renderToStaticMarkup(React.createElement(NakedLegalConsumer))
    ).toThrow('useLanguage must be used within a LanguageProvider.');
  });

  it('should throw error for an unknown legal policy slug', () => {
    const hindiTranslations = getTranslations('hi');
    expect(() =>
      findLegalPolicyBySlug(
        hindiTranslations.legalPolicies.items,
        'unknown-policy' as LegalPolicySlug
      )
    ).toThrow('Unknown legal policy slug: unknown-policy');
  });

      it('should render each legal policy in Hindi with title, sections, and switcher links from hi.json', () => {
        const hindiTranslations = getTranslations('hi');

        for (const policyRecord of hindiTranslations.legalPolicies.items) {
          const htmlMarkup = renderPolicyWithLanguage(
            policyRecord.slug as LegalPolicySlug,
            'hi'
          );

          expect(htmlMarkup).toContain(escapeHtmlEntities(policyRecord.title));
          expect(htmlMarkup).toContain(escapeHtmlEntities(policyRecord.summary));
          expect(htmlMarkup).toContain('href="/"');
          expect(htmlMarkup).toContain(hindiTranslations.legalPolicies.ui.backToHome);

          for (const sectionItem of policyRecord.sections) {
            expect(htmlMarkup).toContain(escapeHtmlEntities(sectionItem.heading));
          }

            for (const navPolicy of hindiTranslations.legalPolicies.items) {
              expect(htmlMarkup).toContain(`href="${navPolicy.path}"`);
            }
          }
        });

          it('should render each legal policy in English with title, sections, and support info from en.json', () => {
            const englishTranslations = getTranslations('en');

            for (const policyRecord of englishTranslations.legalPolicies.items) {
              const htmlMarkup = renderPolicyWithLanguage(
                policyRecord.slug as LegalPolicySlug,
                'en'
              );

              expect(htmlMarkup).toContain(escapeHtmlEntities(policyRecord.title));
              expect(htmlMarkup).toContain(escapeHtmlEntities(policyRecord.summary));
              expect(htmlMarkup).toContain(englishTranslations.legalPolicies.ui.backToHome);
              expect(htmlMarkup).toContain(
                escapeHtmlEntities(englishTranslations.legalPolicies.ui.supportHeading)
              );
              expect(htmlMarkup).toContain('href="tel:+918235882384"');

              for (const sectionItem of policyRecord.sections) {
                expect(htmlMarkup).toContain(escapeHtmlEntities(sectionItem.heading));
              }
            }
          });
        });
