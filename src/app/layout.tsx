import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@/styles/globals.scss';

function siteUrl(): URL {
  if (process.env.NEXT_PUBLIC_ROOT_DOMAIN)
    return new URL(`https://${process.env.NEXT_PUBLIC_ROOT_DOMAIN}`);
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL)
    return new URL(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  return new URL(`http://localhost:${process.env.PORT ?? 3000}`);
}

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: 'Brandkit: one codebase, any brand', template: '%s · Brandkit' },
  description:
    'Build a small brand site with a catalogue, WhatsApp enquiries and opening hours in minutes. One codebase renders every brand from data.',
};

export const viewport: Viewport = { themeColor: '#1f3864' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
