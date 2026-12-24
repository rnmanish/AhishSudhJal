import type { Metadata, Viewport } from 'next';
import './globals.css';
import { englishDict, hindiDict } from '../locales';
import { AppProviders } from '../infrastructure/di/AppProviders';
import { getSiteBaseUrl, PLANT_COORDINATES } from '../infrastructure/config/site.config';

const siteBaseUrl = getSiteBaseUrl();

export const viewport: Viewport = {
  themeColor: '#051329',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteBaseUrl),
  title: `${hindiDict.brand.name} (${englishDict.brand.name}) | ${hindiDict.meta.plantLocation}`,
  description: hindiDict.meta.description,
  keywords: [
    'Ashish Sudh Jal',
    'आशीष शुद्ध जल',
    'RO Water Delivery Siwan',
    'Water Jar Delivery Sarsar',
    '20L Water Puraina',
    'Chilled Water Siwan',
    'Drinking Water Delivery Bihar',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: `${hindiDict.brand.name} (${englishDict.brand.name})`,
    description: hindiDict.meta.description,
    url: siteBaseUrl,
    siteName: 'Ashish Sudh Jal',
    locale: 'hi_IN',
    type: 'website',
  },
};

const localBusinessStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': `${siteBaseUrl}/#business`,
  name: 'Ashish Sudh Jal',
  alternateName: 'आशीष शुद्ध जल',
  description:
    'Sarsar, Siwan RO drinking water treatment plant providing fast doorstep delivery of 20L chilled and normal jars across 15 villages.',
  url: siteBaseUrl,
  telephone: '+919931224651',
  priceRange: '₹25 - ₹40',
  image: `${siteBaseUrl}/logo.png`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Main Road, Sarsar Water Treatment Plant',
    addressLocality: 'Sarsar, Siwan',
    addressRegion: 'Bihar',
    postalCode: '841226',
    addressCountry: 'IN',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: PLANT_COORDINATES.latitude,
    longitude: PLANT_COORDINATES.longitude,
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
      ],
      opens: '06:00',
      closes: '21:00',
    },
  ],
  areaServed: [
    { '@type': 'AdministrativeArea', name: 'Sarsar' },
    { '@type': 'AdministrativeArea', name: 'Puraina' },
    { '@type': 'AdministrativeArea', name: 'Chhap' },
    { '@type': 'AdministrativeArea', name: 'Nathu Chhap' },
    { '@type': 'AdministrativeArea', name: 'Batrauli' },
    { '@type': 'AdministrativeArea', name: 'Mahuwal' },
    { '@type': 'AdministrativeArea', name: 'Hasanpur' },
    { '@type': 'AdministrativeArea', name: 'Pachlakhi' },
    { '@type': 'AdministrativeArea', name: 'Sahuli' },
    { '@type': 'AdministrativeArea', name: 'Barkagaon' },
    { '@type': 'AdministrativeArea', name: 'Kailgarh' },
    { '@type': 'AdministrativeArea', name: 'Bishunpurwa' },
    { '@type': 'AdministrativeArea', name: 'Tanrwa' },
    { '@type': 'AdministrativeArea', name: 'Dhanauti' },
    { '@type': 'AdministrativeArea', name: 'Bindusar' },
  ],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'RO Purified Water Jar Catalog',
    itemListElement: [
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Product',
          name: '20L Chilled RO Water Jar',
          description: '20 Litre chilled pure RO drinking water with 5-stage filtration and TDS 80-120 ppm.',
        },
        price: '35',
        priceCurrency: 'INR',
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Product',
          name: '20L Normal RO Water Jar',
          description: '20 Litre ambient pure RO drinking water with 5-stage filtration and TDS 80-120 ppm.',
        },
        price: '25',
        priceCurrency: 'INR',
      },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  return (
    <html lang="hi" className="dark">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessStructuredData),
          }}
        />
      </head>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
