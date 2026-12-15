export const SITE_NAME = 'DELTAHARDWARE';

export const DEFAULT_SEO_TITLE =
  'DELTAHARDWARE — Architectural Hardware Exporter from India';

export const DEFAULT_SEO_DESCRIPTION =
  'Indian manufacturer and global exporter of forged brass mortise locks, 304 stainless window stays, and 3D concealed hinges in matched PVD finishes.';

export const SITE_OG_IMAGE =
  '/assets/aistudio/Screenshot_2026-12-15_135006_47b9ba2e.png';

export function getSiteUrl(): string {
  const raw = process.env.APP_URL?.trim();
  if (raw && (raw.startsWith('https://') || raw.startsWith('http://'))) {
    return raw.replace(/\/+$/, '');
  }
  return 'https://deltahardware.in';
}
