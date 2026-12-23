'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import type { LegalPolicySlug } from '../../i18n/translations';
import {
findLegalPolicyBySlug,
  interpolate,
} from '../../i18n/translations';
import { useLanguage } from '../../i18n/useLanguage';
import { Header } from '../common/Header';
import { Footer } from '../common/Footer';

export interface LegalPolicyViewProps {
  readonly policySlug: LegalPolicySlug;
  readonly className?: string;
}

const legalPolicyStyles = `
  .asj-legal-page {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background-color: var(--color-bg-base, #030c1a);
    color: var(--color-text-primary, #f8fafc);
  }

  .asj-legal-main {
    flex: 1 0 auto;
    width: 100%;
    max-width: 960px;
    margin: 0 auto;
    padding: 2rem 1rem 4rem;
  }

  @media (min-width: 768px) {
    .asj-legal-main {
      padding: 3rem 1.5rem 5rem;
    }
  }

  .asj-legal-back-link {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 44px;
    padding: 0.5rem 1rem;
    margin-bottom: 1.5rem;
    border-radius: var(--radius-full, 9999px);
    background-color: var(--color-bg-card, rgba(13, 59, 102, 0.45));
    border: 1px solid var(--color-border-subtle, rgba(56, 189, 248, 0.22));
    color: var(--color-primary-300, #bae6fd);
    font-size: 0.9375rem;
    font-weight: 600;
    text-decoration: none;
    transition: border-color 150ms ease, background-color 150ms ease;
  }

  .asj-legal-back-link:hover {
    border-color: var(--color-primary-400, #38bdf8);
    background-color: var(--color-bg-card-hover, rgba(13, 59, 102, 0.7));
  }

  .asj-legal-switcher {
    display: flex;
    flex-wrap: wrap;
    gap: 0.625rem;
    margin-bottom: 2rem;
  }

  .asj-legal-pill {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 0.5rem 1rem;
    border-radius: var(--radius-full, 9999px);
    border: 1px solid var(--color-border-subtle, rgba(56, 189, 248, 0.2));
    background-color: rgba(13, 59, 102, 0.3);
    color: var(--color-text-secondary, #cbd5e1);
    font-size: 0.875rem;
    font-weight: 600;
    text-decoration: none;
    transition: border-color 150ms ease, color 150ms ease, background-color 150ms ease;
  }

  .asj-legal-pill:hover {
    border-color: var(--color-primary-400, #38bdf8);
    color: var(--color-text-primary, #f8fafc);
  }

  .asj-legal-pill--active {
    background: linear-gradient(135deg, rgba(14, 165, 233, 0.28) 0%, rgba(2, 132, 199, 0.38) 100%);
    border-color: var(--color-primary-400, #38bdf8);
    color: var(--color-text-primary, #f8fafc);
  }

  .asj-legal-header {
    padding: 1.75rem;
    margin-bottom: 2rem;
    border-radius: var(--radius-lg, 16px);
    background: linear-gradient(145deg, rgba(13, 59, 102, 0.55) 0%, rgba(5, 19, 41, 0.85) 100%);
    border: 1px solid var(--color-border-subtle, rgba(56, 189, 248, 0.22));
  }

  .asj-legal-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.35rem 0.85rem;
    margin-bottom: 1rem;
    border-radius: var(--radius-full, 9999px);
    background-color: rgba(56, 189, 248, 0.14);
    border: 1px solid rgba(56, 189, 248, 0.35);
    color: var(--color-primary-300, #bae6fd);
    font-size: 0.8125rem;
    font-weight: 600;
  }

  .asj-legal-title {
    margin: 0 0 0.75rem;
    font-size: clamp(1.75rem, 4vw, 2.5rem);
    font-weight: 800;
    line-height: 1.2;
    color: var(--color-text-primary, #f8fafc);
  }

  .asj-legal-updated {
    margin: 0 0 1rem;
    font-size: 0.875rem;
    color: var(--color-primary-300, #bae6fd);
  }

  .asj-legal-summary {
    margin: 0;
    font-size: 1rem;
    line-height: 1.7;
    color: var(--color-text-secondary, #cbd5e1);
  }

  .asj-legal-sections {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .asj-legal-card {
    padding: 1.5rem;
    border-radius: var(--radius-md, 12px);
    background-color: var(--color-bg-card, rgba(13, 59, 102, 0.38));
    border: 1px solid var(--color-border-subtle, rgba(56, 189, 248, 0.18));
  }

  .asj-legal-section-heading {
    margin: 0 0 0.85rem;
    font-size: 1.25rem;
    font-weight: 700;
    color: var(--color-primary-200, #e0f2fe);
  }

  .asj-legal-paragraph {
    margin: 0 0 0.75rem;
    font-size: 0.96875rem;
    line-height: 1.7;
    color: var(--color-text-secondary, #cbd5e1);
  }

  .asj-legal-paragraph:last-child {
    margin-bottom: 0;
  }

  .asj-legal-bullets {
    margin: 0.75rem 0 0;
    padding-left: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }

  .asj-legal-bullet-item {
    font-size: 0.95rem;
    line-height: 1.65;
    color: var(--color-text-secondary, #cbd5e1);
  }

  .asj-legal-contact-box {
    margin-top: 2rem;
    padding: 1.5rem;
    border-radius: var(--radius-lg, 16px);
    background: linear-gradient(135deg, rgba(14, 165, 233, 0.14) 0%, rgba(13, 59, 102, 0.5) 100%);
    border: 1px solid rgba(56, 189, 248, 0.3);
  }

  .asj-legal-contact-title {
    margin: 0 0 0.75rem;
    font-size: 1.125rem;
    font-weight: 700;
    color: var(--color-text-primary, #f8fafc);
  }

  .asj-legal-contact-meta {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin-bottom: 1rem;
    font-size: 0.9375rem;
    color: var(--color-text-secondary, #cbd5e1);
  }

  .asj-legal-contact-row {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .asj-legal-contact-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .asj-legal-action-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 44px;
    padding: 0.625rem 1.25rem;
    border-radius: var(--radius-full, 9999px);
    font-size: 0.9375rem;
    font-weight: 600;
    text-decoration: none;
    background-color: rgba(14, 165, 233, 0.22);
    border: 1px solid rgba(56, 189, 248, 0.45);
    color: var(--color-text-primary, #f8fafc);
  }

  .asj-legal-action-btn:hover {
    background-color: rgba(14, 165, 233, 0.36);
  }

  .asj-legal-page a:focus-visible {
    outline: 2px solid var(--color-primary-400, #38bdf8);
    outline-offset: 2px;
  }
`;

export function LegalPolicyView({
  policySlug,
  className: customClassName,
}: LegalPolicyViewProps): JSX.Element {
  const { t } = useLanguage();
  const policiesList = t.legalPolicies.items;
  const legalUi = t.legalPolicies.ui;
  const activePolicy = findLegalPolicyBySlug(policiesList, policySlug);

  const whatsappMessage = interpolate(legalUi.whatsappQuestionTemplate, {
    title: activePolicy.title,
  });
  const whatsappUrl = `https://wa.me/${t.brand.whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;
  const hotlineUrl = `tel:+91${t.brand.hotlineNumber}`;

  const containerClassNames = ['asj-legal-page', customClassName ?? '']
    .filter(Boolean)
    .join(' ');

  const backLinkElement = React.createElement(
    Link,
    { href: '/', className: 'asj-legal-back-link' },
    React.createElement(ArrowLeft, { size: 18, 'aria-hidden': true }),
    React.createElement('span', null, legalUi.backToHome)
  );

  const switcherNavElement = React.createElement(
    'nav',
    {
      className: 'asj-legal-switcher',
      'aria-label': legalUi.navAriaLabel,
    },
      policiesList.map((policyItem) => {
        const isActive = policyItem.slug === activePolicy.slug;
        const pillClass = isActive
          ? 'asj-legal-pill asj-legal-pill--active'
          : 'asj-legal-pill';

        return React.createElement(
          Link,
          {
            key: policyItem.slug,
            href: policyItem.path,
            className: pillClass,
            'aria-current': isActive ? 'page' : undefined,
          },
        policyItem.shortTitle
        );
      })
  );

  const policyHeaderElement = React.createElement(
    'header',
    { className: 'asj-legal-header' },
    React.createElement(
      'div',
      { className: 'asj-legal-badge' },
      React.createElement(ShieldCheck, { size: 16, 'aria-hidden': true }),
      React.createElement('span', null, legalUi.badgeText)
    ),
    React.createElement(
      'h1',
      { id: 'asj-legal-page-title', className: 'asj-legal-title' },
      activePolicy.title
    ),
    React.createElement(
      'p',
      { className: 'asj-legal-updated' },
          `${legalUi.lastUpdatedPrefix}: ${activePolicy.lastUpdated}`
    ),
    React.createElement(
      'p',
      { className: 'asj-legal-summary' },
      activePolicy.summary
    )
  );

  const sectionsElement = React.createElement(
    'div',
    { className: 'asj-legal-sections' },
        activePolicy.sections.map((sectionItem) =>
          React.createElement(
            'section',
            {
              key: sectionItem.id,
              className: 'asj-legal-card',
              'aria-labelledby': `legal-section-${sectionItem.id}`,
            },
            React.createElement(
              'h2',
              {
                id: `legal-section-${sectionItem.id}`,
                className: 'asj-legal-section-heading',
              },
          sectionItem.heading
            ),
              sectionItem.paragraphs.map((paragraphText, paragraphIndex) =>
                React.createElement(
                  'p',
                  {
                    key: `${sectionItem.id}-para-${paragraphIndex}`,
                    className: 'asj-legal-paragraph',
                  },
                  paragraphText
                )
              ),
        sectionItem.bullets.length > 0
                ? React.createElement(
                  'ul',
                  { className: 'asj-legal-bullets' },
                    sectionItem.bullets.map((bulletText, bulletIndex) =>
                      React.createElement(
                        'li',
                        {
                          key: `${sectionItem.id}-bullet-${bulletIndex}`,
                          className: 'asj-legal-bullet-item',
                        },
                        bulletText
                      )
                    )
                  )
          : null
  )
    )
  );

  const contactBoxElement = React.createElement(
    'aside',
    {
      className: 'asj-legal-contact-box',
      'aria-labelledby': 'asj-legal-contact-heading',
    },
    React.createElement(
      'h2',
      {
        id: 'asj-legal-contact-heading',
        className: 'asj-legal-contact-title',
      },
      legalUi.supportHeading
    ),
    React.createElement(
      'div',
      { className: 'asj-legal-contact-meta' },
      React.createElement(
        'div',
        { className: 'asj-legal-contact-row' },
        React.createElement(MapPin, { size: 18, 'aria-hidden': true }),
        React.createElement('span', null, t.brand.plantAddress)
      ),
      React.createElement(
        'div',
        { className: 'asj-legal-contact-row' },
        React.createElement(Clock, { size: 18, 'aria-hidden': true }),
        React.createElement('span', null, t.map.openingHours)
      )
    ),
    React.createElement(
      'div',
      { className: 'asj-legal-contact-actions' },
      React.createElement(
        'a',
        { href: hotlineUrl, className: 'asj-legal-action-btn' },
        React.createElement(Phone, { size: 18, 'aria-hidden': true }),
        React.createElement('span', null, t.brand.hotline)
      ),
      React.createElement(
        'a',
        {
          href: whatsappUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
          className: 'asj-legal-action-btn',
        },
        React.createElement(MessageCircle, { size: 18, 'aria-hidden': true }),
        React.createElement('span', null, t.nav.whatsappOrder)
      )
    )
  );

  return React.createElement(
    'div',
    { className: containerClassNames },
    React.createElement(Header),
    React.createElement(
      'main',
      {
        className: 'asj-legal-main',
        'aria-labelledby': 'asj-legal-page-title',
      },
      backLinkElement,
      switcherNavElement,
      policyHeaderElement,
      sectionsElement,
      contactBoxElement
    ),
    React.createElement(Footer),
    React.createElement('style', null, legalPolicyStyles)
  );
}
