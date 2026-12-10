import 'server-only';
import { and, asc, count, eq, gt, gte, isNotNull, lt, sql } from 'drizzle-orm';
import { unstable_cache } from 'next/cache';
import type { Brand } from '@/lib/brand-schema';
import { getDb, schema } from '@/db';

export const DEMO_DAYS = 7;
export const CREATES_PER_DAY = 3;

export type SiteBrand = Brand & {
  isDemo: boolean;
  /** ISO string, or null for non-expiring showcase brands. */
  expiresAt: string | null;
};

export function brandTag(slug: string) {
  return `brand:${slug}`;
}

async function loadBrand(slug: string): Promise<(SiteBrand & { id: number }) | null> {
  const db = getDb();
  const [row] = await db.select().from(schema.brands).where(eq(schema.brands.slug, slug)).limit(1);
  if (!row) return null;
  const rows = await db
    .select()
    .from(schema.items)
    .where(eq(schema.items.brandId, row.id))
    .orderBy(asc(schema.items.position));
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    category: row.category as Brand['category'],
    theme: row.theme as Brand['theme'],
    about: row.about,
    whatsapp: row.whatsapp,
    mapsUrl: row.mapsUrl,
    instagram: row.instagram,
    contactUrl: row.contactUrl,
    hours: row.hours,
    items: rows.map((i) => ({
      name: i.name,
      description: i.description,
      price: i.price,
      icon: i.icon as Brand['items'][number]['icon'],
    })),
    isDemo: row.isDemo,
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
  };
}

/**
 * Cached per slug; saving a brand calls revalidateTag(brandTag(slug)).
 * A miss is never served from the cache: the cached loader throws instead of caching null,
 * so a page visited before its brand exists does not stay a 404 once the brand is created.
 */
export async function getBrand(slug: string) {
  try {
    return await unstable_cache(
      async () => {
        const brand = await loadBrand(slug);
        if (!brand) throw new BrandMissing();
        return brand;
      },
      ['brand', slug],
      { tags: [brandTag(slug)], revalidate: 3600 },
    )();
  } catch (err) {
    if (err instanceof BrandMissing) return null;
    throw err;
  }
}

class BrandMissing extends Error {}

export function isExpired(b: { expiresAt: string | null }, now = new Date()): boolean {
  return b.expiresAt !== null && new Date(b.expiresAt).getTime() <= now.getTime();
}

export async function slugTaken(slug: string): Promise<boolean> {
  const db = getDb();
  const [row] = await db
    .select({ id: schema.brands.id })
    .from(schema.brands)
    .where(eq(schema.brands.slug, slug))
    .limit(1);
  return Boolean(row);
}

export async function getEditHash(slug: string): Promise<{ id: number; hash: string } | null> {
  const db = getDb();
  const [row] = await db
    .select({ id: schema.brands.id, hash: schema.brands.editTokenHash })
    .from(schema.brands)
    .where(eq(schema.brands.slug, slug))
    .limit(1);
  return row ?? null;
}

export async function createsToday(ipHash: string): Promise<number> {
  const db = getDb();
  const [row] = await db
    .select({ n: count() })
    .from(schema.createAttempts)
    .where(
      and(
        eq(schema.createAttempts.ipHash, ipHash),
        gt(schema.createAttempts.createdAt, sql`now() - interval '1 day'`),
      ),
    );
  return row?.n ?? 0;
}

function brandValues(b: Brand) {
  return {
    name: b.name,
    tagline: b.tagline,
    category: b.category,
    theme: b.theme,
    about: b.about,
    whatsapp: b.whatsapp,
    mapsUrl: b.mapsUrl,
    instagram: b.instagram,
    contactUrl: b.contactUrl,
    hours: b.hours,
  };
}

function itemValues(brandId: number, b: Brand) {
  return b.items.map((it, position) => ({
    brandId,
    position,
    name: it.name,
    description: it.description,
    price: it.price,
    icon: it.icon,
  }));
}

export async function insertBrand(
  b: Brand,
  opts: { editTokenHash: string; ipHash: string | null; isDemo: boolean },
): Promise<void> {
  const db = getDb();
  await db.transaction(async (tx) => {
    const expiresAt = opts.isDemo ? new Date(Date.now() + DEMO_DAYS * 864e5) : null;
    const [row] = await tx
      .insert(schema.brands)
      .values({
        slug: b.slug,
        ...brandValues(b),
        editTokenHash: opts.editTokenHash,
        isDemo: opts.isDemo,
        expiresAt,
      })
      .returning({ id: schema.brands.id });
    if (b.items.length) await tx.insert(schema.items).values(itemValues(row!.id, b));
    if (opts.ipHash) await tx.insert(schema.createAttempts).values({ ipHash: opts.ipHash });
  });
}

export async function updateBrand(id: number, b: Brand): Promise<void> {
  const db = getDb();
  await db.transaction(async (tx) => {
    await tx.update(schema.brands).set(brandValues(b)).where(eq(schema.brands.id, id));
    await tx.delete(schema.items).where(eq(schema.items.brandId, id));
    if (b.items.length) await tx.insert(schema.items).values(itemValues(id, b));
  });
}

/** Delete expired demo brands (items and stats cascade) and old rate-limit rows. */
export async function expireDemos(): Promise<{ brands: string[]; attempts: number }> {
  const db = getDb();
  const removed = await db
    .delete(schema.brands)
    .where(
      and(
        eq(schema.brands.isDemo, true),
        isNotNull(schema.brands.expiresAt),
        lt(schema.brands.expiresAt, sql`now()`),
      ),
    )
    .returning({ slug: schema.brands.slug });
  const attempts = await db
    .delete(schema.createAttempts)
    .where(lt(schema.createAttempts.createdAt, sql`now() - interval '2 days'`))
    .returning({ id: schema.createAttempts.id });
  return { brands: removed.map((r) => r.slug), attempts: attempts.length };
}

export type StatKind = 'view' | 'whatsapp';

/** Add one to today's counter (Asia/Kolkata date). Unknown or expired slugs are ignored. */
export async function recordStat(slug: string, kind: StatKind): Promise<boolean> {
  const db = getDb();
  const [brand] = await db
    .select({ id: schema.brands.id, expiresAt: schema.brands.expiresAt })
    .from(schema.brands)
    .where(eq(schema.brands.slug, slug))
    .limit(1);
  if (!brand || (brand.expiresAt && brand.expiresAt.getTime() < Date.now())) return false;
  const today = sql`(now() at time zone 'Asia/Kolkata')::date`;
  const views = kind === 'view' ? 1 : 0;
  const clicks = kind === 'whatsapp' ? 1 : 0;
  await db
    .insert(schema.dailyStats)
    .values({ brandId: brand.id, date: today as unknown as string, views, whatsappClicks: clicks })
    .onConflictDoUpdate({
      target: [schema.dailyStats.brandId, schema.dailyStats.date],
      set: {
        views: sql`${schema.dailyStats.views} + ${views}`,
        whatsappClicks: sql`${schema.dailyStats.whatsappClicks} + ${clicks}`,
      },
    });
  return true;
}

export type DayStat = { date: string; views: number; whatsappClicks: number };

/** The last 7 days (today included, Asia/Kolkata), with zero rows filled in. */
export async function lastSevenDays(brandId: number): Promise<DayStat[]> {
  const db = getDb();
  const rows = await db
    .select()
    .from(schema.dailyStats)
    .where(
      and(
        eq(schema.dailyStats.brandId, brandId),
        gte(schema.dailyStats.date, sql`((now() at time zone 'Asia/Kolkata')::date - 6)`),
      ),
    );
  const byDate = new Map(rows.map((r) => [r.date, r]));
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' });
  const out: DayStat[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = fmt.format(new Date(Date.now() - i * 864e5));
    const r = byDate.get(date);
    out.push({ date, views: r?.views ?? 0, whatsappClicks: r?.whatsappClicks ?? 0 });
  }
  return out;
}
