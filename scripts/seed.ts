import './env';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '../src/db/schema';
import { brandSchema } from '../src/lib/brand-schema';
import { SHOWCASE } from '../src/lib/showcase';
import { hashToken, newEditToken } from '../src/lib/token';

/** Upsert the three non-expiring showcase brands. Safe to run repeatedly. */
async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set.');
  const client = postgres(url, { max: 1, prepare: false });
  const db = drizzle(client, { schema });
  const origin = process.env.SEED_ORIGIN ?? 'http://localhost:3000';

  for (const input of SHOWCASE) {
    const b = brandSchema.parse(input);
    const token = newEditToken();
    const values = {
      slug: b.slug,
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
      editTokenHash: hashToken(token),
      isDemo: false,
      expiresAt: null,
    };
    await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(schema.brands)
        .values(values)
        .onConflictDoUpdate({ target: schema.brands.slug, set: values })
        .returning({ id: schema.brands.id });
      await tx.delete(schema.items).where(eq(schema.items.brandId, row!.id));
      await tx
        .insert(schema.items)
        .values(b.items.map((it, position) => ({ ...it, brandId: row!.id, position })));
    });
    console.log(
      `Seeded ${b.slug}: ${origin}/s/${b.slug}  (edit: ${origin}/edit/${b.slug}?token=${token})`,
    );
  }
  await client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
