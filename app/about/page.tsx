import type { Metadata } from 'next';
import { AboutUsView } from '@/components/AboutUsView';
import { SITE_OG_IMAGE } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'About Us — Indian Hardware Manufacturer & Exporter',
  description:
    'Discover DELTAHARDWARE’s Indian CNC manufacturing facility, 500-hour coastal PVD Finish Lab, and architectural hardware exports to 25+ countries.',
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    title: 'About DELTAHARDWARE — Indian Hardware Manufacturer & Exporter',
    description:
      'Discover DELTAHARDWARE’s Indian CNC manufacturing facility, 500-hour coastal PVD Finish Lab, and architectural hardware exports to 25+ countries.',
    url: '/about',
    images: [{ url: SITE_OG_IMAGE, alt: 'DELTAHARDWARE Finish Lab & Manufacturing' }],
  },
};

export default function AboutPage() {
  return <AboutUsView />;
}
