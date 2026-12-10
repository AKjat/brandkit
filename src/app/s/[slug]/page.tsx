import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteRenderer } from '@/components/site/SiteRenderer';
import { Tracker } from '@/components/site/Tracker';
import { slugProblem } from '@/lib/slug';
import { getBrand, isExpired } from '@/server/brands';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  if (slugProblem(slug) !== null) return null;
  const brand = await getBrand(slug);
  if (!brand || isExpired(brand)) return null;
  return brand;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const brand = await load(slug);
  if (!brand) return { title: 'Not found', robots: { index: false, follow: false } };
  return {
    title: { absolute: brand.name },
    description: brand.tagline || brand.about.slice(0, 150),
    // Demo sites must never be indexed.
    robots: { index: false, follow: false, nocache: true },
    openGraph: { title: brand.name, description: brand.tagline, type: 'website' },
  };
}

export default async function BrandPage({ params }: Props) {
  const { slug } = await params;
  const brand = await load(slug);
  if (!brand) notFound();
  return (
    <>
      <SiteRenderer brand={brand} now={new Date()} expiresAt={brand.expiresAt} />
      <Tracker slug={brand.slug} />
    </>
  );
}
