import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

export type Db = PostgresJsDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { brandkitDb?: Db };

/**
 * Lazily connect, so `next build` and pages that never touch the database work without DATABASE_URL.
 * `prepare: false` keeps it compatible with poolers such as Neon's pgbouncer endpoint.
 */
export function getDb(): Db {
  if (globalForDb.brandkitDb) return globalForDb.brandkitDb;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set.');
  const client = postgres(url, { prepare: false, max: 5 });
  globalForDb.brandkitDb = drizzle(client, { schema });
  return globalForDb.brandkitDb;
}

export { schema };
