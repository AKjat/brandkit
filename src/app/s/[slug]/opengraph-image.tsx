import { ImageResponse } from 'next/og';
import { readableOn } from '@/lib/contrast';
import { slugProblem } from '@/lib/slug';
import { getBrand, isExpired } from '@/server/brands';

export const runtime = 'nodejs';
export const alt = 'Brand share image';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const brand = slugProblem(slug) === null ? await getBrand(slug) : null;
  const ok = brand && !isExpired(brand);
  const primary = ok ? brand.theme.colors.primary : '#1f3864';
  const bg = ok ? brand.theme.colors.background : '#ffffff';
  const fg = readableOn(primary);

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: primary,
        color: fg,
        padding: 72,
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', width: 120, height: 12, background: bg, borderRadius: 6 }} />
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.05 }}>
          {ok ? brand.name : 'Brandkit'}
        </div>
        <div style={{ fontSize: 38, marginTop: 24, maxWidth: 980 }}>
          {ok ? brand.tagline : 'One codebase, any brand'}
        </div>
      </div>
      <div style={{ display: 'flex', fontSize: 26, opacity: 0.9 }}>
        Demo site · made with Brandkit
      </div>
    </div>,
    size,
  );
}
