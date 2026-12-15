import type { Metadata } from 'next';
import { ProductDetailsView } from '@/components/ProductDetailsView';
import { SITE_OG_IMAGE } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Architectural Hardware Catalogue — Exported from India',
  description:
    'Explore solid-forged mortise locks, 304 stainless steel friction window stays, and 3D concealed hinges engineered in India for global projects.',
  alternates: {
    canonical: '/products',
  },
  openGraph: {
    title: 'DELTAHARDWARE Catalogue — Locks, Window Stays & Hinges',
    description:
      'Explore solid-forged mortise locks, 304 stainless steel friction window stays, and 3D concealed hinges engineered in India for global projects.',
    url: '/products',
    images: [{ url: SITE_OG_IMAGE, alt: 'DELTAHARDWARE Architectural Hardware Catalogue' }],
  },
};

export default function ProductsIndexPage() {
  return <ProductDetailsView sku="DH-M90" />;
}
