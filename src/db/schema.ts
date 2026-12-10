import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import type { Hours } from '@/lib/hours';
import type { Theme } from '@/lib/theme';

export const brands = pgTable(
  'brands',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull(),
    name: text('name').notNull(),
    tagline: text('tagline').notNull().default(''),
    category: text('category').notNull(),
    theme: jsonb('theme').$type<Theme>().notNull(),
    about: text('about').notNull().default(''),
    whatsapp: text('whatsapp').notNull().default(''),
    mapsUrl: text('maps_url').notNull().default(''),
    instagram: text('instagram').notNull().default(''),
    hours: jsonb('hours').$type<Hours>().notNull(),
    contactUrl: text('contact_url').notNull().default(''),
    editTokenHash: text('edit_token_hash').notNull(),
    isDemo: boolean('is_demo').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
  },
  (t) => [uniqueIndex('brands_slug_key').on(t.slug), index('brands_expires_idx').on(t.expiresAt)],
);

export const items = pgTable(
  'items',
  {
    id: serial('id').primaryKey(),
    brandId: integer('brand_id')
      .notNull()
      .references(() => brands.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
    name: text('name').notNull(),
    description: text('description').notNull().default(''),
    price: numeric('price', { precision: 12, scale: 2, mode: 'number' }),
    icon: text('icon').notNull(),
  },
  (t) => [index('items_brand_idx').on(t.brandId, t.position)],
);

export const createAttempts = pgTable(
  'create_attempts',
  {
    id: serial('id').primaryKey(),
    ipHash: text('ip_hash').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('create_attempts_ip_idx').on(t.ipHash, t.createdAt)],
);

export const dailyStats = pgTable(
  'daily_stats',
  {
    brandId: integer('brand_id')
      .notNull()
      .references(() => brands.id, { onDelete: 'cascade' }),
    date: date('date', { mode: 'string' }).notNull(),
    views: integer('views').notNull().default(0),
    whatsappClicks: integer('whatsapp_clicks').notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.brandId, t.date] })],
);

export type BrandRow = typeof brands.$inferSelect;
export type ItemRow = typeof items.$inferSelect;
