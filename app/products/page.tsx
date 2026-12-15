import type { Metadata } from 'next';
import { AllProductsView } from '@/components/AllProductsView';
import { SITE_OG_IMAGE } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'All Architectural Hardware Products — Exported from India',
  description:
    'Browse all DELTAHARDWARE door locks, 304 stainless steel friction window stays, 3D concealed hinges, and architectural hardware exported worldwide from India.',
  alternates: {
    canonical: '/products',
  },
  openGraph: {
    title: 'All Products — DELTAHARDWARE Architectural Hardware',
    description:
      'Browse all DELTAHARDWARE door locks, 304 stainless steel friction window stays, 3D concealed hinges, and architectural hardware exported worldwide from India.',
    url: '/products',
    images: [{ url: SITE_OG_IMAGE, alt: 'DELTAHARDWARE All Products' }],
  },
};

export default async function ProductsIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  return <AllProductsView initialCategory={category} />;
}
