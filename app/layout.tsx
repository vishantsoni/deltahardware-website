import type { Metadata } from 'next';
import {
  Wix_Madefor_Display,
  Commissioner,
  Spline_Sans_Mono,
} from 'next/font/google';
import './globals.css';
import { DeltaHardwareProvider } from '@/components/DeltaHardwareProvider';
import {
  DEFAULT_SEO_DESCRIPTION,
  DEFAULT_SEO_TITLE,
  getSiteUrl,
  SITE_NAME,
  SITE_OG_IMAGE,
} from '@/lib/seo';

const wixMadefor = Wix_Madefor_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-wix-madefor',
  display: 'swap',
});

const commissioner = Commissioner({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-commissioner',
  display: 'swap',
});

const splineMono = Spline_Sans_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-spline-mono',
  display: 'swap',
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: DEFAULT_SEO_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_SEO_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    'DELTAHARDWARE',
    'architectural hardware exporter India',
    'mortise door locks manufacturer India',
    '304 stainless steel window stays exporter',
    '3D concealed door hinges India',
    'PVD matte black satin brass door hardware',
    'ANSI Grade 1 deadbolt India export',
    'OEM architectural hardware India',
  ],
  authors: [
    { name: SITE_NAME },
    { name: 'GTS — Ganesh Tech Solution' },
  ],
  creator: 'GTS — Ganesh Tech Solution',
  publisher: SITE_NAME,
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_IN',
    url: siteUrl,
    title: DEFAULT_SEO_TITLE,
    description: DEFAULT_SEO_DESCRIPTION,
    images: [
      {
        url: SITE_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'DELTAHARDWARE — Architectural Hardware Manufacturer & Global Exporter from India',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_SEO_TITLE,
    description: DEFAULT_SEO_DESCRIPTION,
    images: [SITE_OG_IMAGE],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${siteUrl}/#organization`,
        name: SITE_NAME,
        url: siteUrl,
        logo: `${siteUrl}${SITE_OG_IMAGE}`,
        description: DEFAULT_SEO_DESCRIPTION,
        email: 'contact@deltahardware.in',
        telephone: '+91-98085-87427',
        contactPoint: [
          {
            '@type': 'ContactPoint',
            telephone: '+91-98085-87427',
            email: 'contact@deltahardware.in',
            contactType: 'sales',
            areaServed: 'Worldwide',
            availableLanguage: ['English', 'Hindi'],
          },
        ],
        address: {
          '@type': 'PostalAddress',
          addressCountry: 'IN',
        },
        areaServed: [
          'IN',
          'AE',
          'SA',
          'GB',
          'US',
          'CA',
          'DE',
          'AU',
          'SG',
          'ZA',
          'KE',
        ],
        knowsAbout: [
          'Architectural Mortise Door Locks',
          '304 Stainless Steel Friction Window Stays',
          '3D Concealed Architectural Hinges',
          'PVD Surface Finishing',
          'Global Architectural Hardware Exports from India',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        name: SITE_NAME,
        url: siteUrl,
        description: DEFAULT_SEO_DESCRIPTION,
        publisher: { '@id': `${siteUrl}/#organization` },
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${wixMadefor.variable} ${commissioner.variable} ${splineMono.variable} scroll-smooth`}
    >
      <body
        suppressHydrationWarning
        className="bg-light-surface text-light-on-surface font-body antialiased selection:bg-light-primary-container selection:text-light-on-primary-container"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd).replace(/</g, '\\u003c'),
          }}
        />
        <DeltaHardwareProvider>{children}</DeltaHardwareProvider>
      </body>
    </html>
  );
}
