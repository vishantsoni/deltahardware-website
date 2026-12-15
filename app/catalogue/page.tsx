import type { Metadata } from 'next';
import { CatalogueView } from '@/components/CatalogueView';
import { SITE_OG_IMAGE } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Architectural Hardware Catalogue — Exported from India',
  description:
    'Browse the full DELTAHARDWARE architectural specification catalogue featuring solid-forged mortise locks, 304 stainless window stays, and 3D concealed hinges exported worldwide from India.',
  alternates: {
    canonical: '/catalogue',
  },
  openGraph: {
    title: 'DELTAHARDWARE Architectural Hardware Catalogue',
    description:
      'Browse the full DELTAHARDWARE architectural specification catalogue featuring solid-forged mortise locks, 304 stainless window stays, and 3D concealed hinges exported worldwide from India.',
    url: '/catalogue',
    images: [{ url: SITE_OG_IMAGE, alt: 'DELTAHARDWARE Architectural Hardware Catalogue' }],
  },
};

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  return <CatalogueView initialCategory={category} />;
}
