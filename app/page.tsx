import type { Metadata } from 'next';
import { HomeShowcase } from '@/components/HomeShowcase';
import { INITIAL_PRODUCTS } from '@/lib/hardware-data';
import {
  DEFAULT_SEO_DESCRIPTION,
  DEFAULT_SEO_TITLE,
  getSiteUrl,
} from '@/lib/seo';

export const metadata: Metadata = {
  title: DEFAULT_SEO_TITLE,
  description: DEFAULT_SEO_DESCRIPTION,
  alternates: {
    canonical: '/',
  },
};

export default function HomePage() {
  const siteUrl = getSiteUrl();

  const homeJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ItemList',
        name: 'DELTAHARDWARE Architectural Hardware Catalogue',
        itemListElement: INITIAL_PRODUCTS.map((product, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: `${siteUrl}/products/${encodeURIComponent(product.sku)}`,
          name: product.name,
        })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'What is the minimum order quantity (MOQ) for quotes?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Homeowners can request quotes starting from 1–2 sets. Contractor slab pricing starts at 10+ units, and wholesale export dealer rates apply at 50+ units.',
            },
          },
          {
            '@type': 'Question',
            name: 'Are DELTAHARDWARE window stays suitable for coastal cities?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. All Apex friction window stays use 304-grade stainless steel tracks and pass 500-hour ASTM B117 salt-spray testing against coastal corrosion.',
            },
          },
          {
            '@type': 'Question',
            name: 'Do locks, window stays, and hinges match in the same PVD finish?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. Matte Black (MB-01), Satin Brass (SB-02), and Brushed Nickel (BN-03) are calibrated across our entire catalog so every opening matches.',
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(homeJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <HomeShowcase />
    </>
  );
}
