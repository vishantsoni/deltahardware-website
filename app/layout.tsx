import type { Metadata } from 'next';
import {
  Wix_Madefor_Display,
  Commissioner,
  Spline_Sans_Mono,
} from 'next/font/google';
import './globals.css';
import { DeltaHardwareProvider } from '@/components/DeltaHardwareProvider';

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

export const metadata: Metadata = {
  title: 'DELTAHARDWARE — Architectural Locks, Window Stays & Hinges',
  description:
    'Solid-forged mortise locks, 304 stainless friction window stays, and 3D concealed hinges—crafted in matched PVD finishes for homes, towers, and dealerships.',
  openGraph: {
    title: 'DELTAHARDWARE — Architectural Locks, Window Stays & Hinges',
    description:
      'Solid-forged mortise locks, 304 stainless friction window stays, and 3D concealed hinges—crafted in matched PVD finishes for homes, towers, and dealerships.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DELTAHARDWARE — Architectural Locks, Window Stays & Hinges',
    description:
      'Solid-forged mortise locks, 304 stainless friction window stays, and 3D concealed hinges—crafted in matched PVD finishes.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${wixMadefor.variable} ${commissioner.variable} ${splineMono.variable} scroll-smooth`}
    >
      <body
        suppressHydrationWarning
        className="bg-light-surface text-light-on-surface font-body antialiased selection:bg-light-primary-container selection:text-light-on-primary-container"
      >
        <DeltaHardwareProvider>{children}</DeltaHardwareProvider>
      </body>
    </html>
  );
}
