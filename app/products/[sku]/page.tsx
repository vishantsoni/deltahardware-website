import type { Metadata } from 'next';
import { ProductDetailsView } from '@/components/ProductDetailsView';
import { INITIAL_PRODUCTS } from '@/lib/hardware-data';
import { getSiteUrl, SITE_NAME } from '@/lib/seo';

function findProductBySku(sku: string) {
  const normalized = sku.toUpperCase();
  return (
    INITIAL_PRODUCTS.find((p) => p.sku.toUpperCase() === normalized) ??
    INITIAL_PRODUCTS[0]
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sku: string }>;
}): Promise<Metadata> {
  const { sku } = await params;
  const product = findProductBySku(sku);
  const title = `${product.name} (${product.sku}) — ${product.categoryLabel}`;
  const description = `${product.description} Manufactured in India by ${SITE_NAME} for global architectural export in ${product.finishes.join(', ')}.`;

  return {
    title,
    description: description.slice(0, 160),
    alternates: {
      canonical: `/products/${encodeURIComponent(product.sku)}`,
    },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description: description.slice(0, 160),
      url: `/products/${encodeURIComponent(product.sku)}`,
      images: [{ url: product.image, alt: product.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${SITE_NAME}`,
      description: description.slice(0, 160),
      images: [product.image],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ sku: string }>;
}) {
  const { sku } = await params;
  const product = findProductBySku(sku);
  const siteUrl = getSiteUrl();

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        name: product.name,
        sku: product.sku,
        description: product.description,
        image: product.image,
        category: product.categoryLabel,
        brand: {
          '@type': 'Brand',
          name: SITE_NAME,
        },
        manufacturer: {
          '@type': 'Organization',
          name: SITE_NAME,
          address: {
            '@type': 'PostalAddress',
            addressCountry: 'IN',
          },
        },
        offers: {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: String(product.unitRateInr),
          availability:
            product.stockStatus === 'In Stock'
              ? 'https://schema.org/InStock'
              : 'https://schema.org/LimitedAvailability',
          url: `${siteUrl}/products/${encodeURIComponent(product.sku)}`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${siteUrl}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: product.categoryLabel,
            item: `${siteUrl}/products`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: product.name,
            item: `${siteUrl}/products/${encodeURIComponent(product.sku)}`,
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
          __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <ProductDetailsView sku={sku} />
    </>
  );
}
