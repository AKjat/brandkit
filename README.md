# Brandkit

**One codebase, any brand, all from data.** Brandkit is a small brand site and catalogue builder. A
short wizard turns a few answers into a public site with a catalogue, WhatsApp enquiries, opening
hours, a share image, a QR poster and simple visit stats. Every site, including the live preview in
the wizard, is the same React `SiteRenderer` reading one row from Postgres.

This is a portfolio demo. All brands are fictional, demo sites show a banner, are `noindex`, and are
deleted after 7 days.

![Landing page](docs/landing.png)

## What it shows

- **Data-driven theming**: colours, font, corner radius and layout are stored as JSON and applied as
  CSS variables. The preview uses container queries, so the phone/desktop toggle reflows the real
  renderer.
- **Accessibility by default**: every palette is checked for WCAG AA (4.5:1) and auto-adjusted, with
  a plain-language note explaining what changed. Keyboard-friendly wizard with labelled fields,
  error summaries and focus management.
- **Colours from a logo, privately**: the logo is drawn to a `<canvas>` in the browser and clustered
  with a small k-means. The image is never uploaded or stored.
- **"Write it for me" at zero cost**: an instant template writer (category phrase banks plus the
  owner's one-liner and keywords, with variations), and an opt-in **on-device AI** writer using
  SmolLM2-360M-Instruct with Transformers.js in a Web Worker (WebGPU when available, else WASM).
  Both outputs pass the same zod and blocked-words checks.
- **Safety for a public demo**: text only with length limits (no HTML, no uploads), reserved slugs,
  a small blocked-words list, 3 creates per IP per day (IPs are HMAC-hashed with a server secret),
  secret edit links where only a SHA-256 hash of the token is stored, and a daily cron that removes
  expired demos.
- **Growth features**: business templates, per-item `wa.me` links, Google Maps and Instagram links,
  "Open now / Closed" in Asia/Kolkata time (including ranges past midnight), `next/og` share images,
  a printable A5 QR poster, and cookie-free 7-day stats sent with `navigator.sendBeacon`.

| Brand site (desktop)                     | Brand site (phone)               |
| ---------------------------------------- | -------------------------------- |
| ![Kettle & Crumb](docs/site-desktop.png) | ![Voltline](docs/site-phone.png) |

| Wizard: theme step with live preview | Edit page: QR poster and stats           |
| ------------------------------------ | ---------------------------------------- |
| ![Wizard](docs/wizard-theme.png)     | ![Edit page](docs/edit-poster-stats.png) |

## Architecture

```
src/
  app/
    page.tsx                      Landing: pitch, 3 showcase brands, "Create your brand"
    new/page.tsx                  Onboarding wizard (create mode)
    edit/[slug]/page.tsx          Same wizard pre-filled, plus QR poster and stats (token-checked)
    s/[slug]/page.tsx             Public brand site (noindex, demo banner)
    s/[slug]/opengraph-image.tsx  Share image from the brand's colours, name and tagline
    actions.ts                    Server Actions: createBrandAction, updateBrandAction
    api/slug                      Live slug availability
    api/track                     Cookie-free view / WhatsApp-tap counters (bots filtered)
    api/cron/expire               Daily cleanup, protected by CRON_SECRET
  middleware.ts                   slug.localhost / slug.$NEXT_PUBLIC_ROOT_DOMAIN → /s/slug
  components/site/SiteRenderer    The one renderer for real sites and the preview
  components/wizard/              Template, Basics, Theme, Content, Review steps + Preview
  components/edit/                QR poster (qrcode, PNG + print CSS) and stats table
  db/schema.ts                    Drizzle schema: brands, items, create_attempts, daily_stats
  lib/                            Pure, unit-tested logic: zod schema, slugs, contrast,
                                  k-means, hours, wa.me links, tokens, host parsing, writer
  server/brands.ts                Queries (cached per slug, revalidated on save)
public/writer-worker.js           Module worker running SmolLM2 with Transformers.js
drizzle/                          SQL migrations
scripts/                          migrate.ts and seed.ts (3 non-expiring showcase brands)
e2e/                              Playwright tests
```

- **Next.js 15 App Router**, TypeScript strict, SCSS modules with CSS variables (accent `#1F3864`).
- **Postgres** through **Drizzle ORM** and the `postgres` (postgres.js) driver, configured by
  `DATABASE_URL`. Works with Neon's pooled endpoint (`prepare: false`).
- **zod** schemas in `src/lib/brand-schema.ts` are shared by the wizard and the Server Actions, so
  the client and server enforce identical rules (including the contrast check).
- The brand page reads through `unstable_cache` tagged `brand:<slug>`. Saving calls
  `revalidateTag` and `revalidatePath`, so edits show immediately.

### Data model

| Table             | Columns                                                                                                                                                                                   |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `brands`          | id, slug (unique), name, tagline, category, theme (jsonb), about, whatsapp, maps_url, instagram, hours (jsonb per weekday), contact_url, edit_token_hash, is_demo, created_at, expires_at |
| `items`           | id, brand_id, position, name, description, price (nullable), icon (preset key)                                                                                                            |
| `create_attempts` | ip_hash, created_at                                                                                                                                                                       |
| `daily_stats`     | brand_id, date, views, whatsapp_clicks (primary key: brand_id + date)                                                                                                                     |

## Local setup

Requirements: Node 20 and a Postgres 16 database (local, Docker, or a free Neon branch).

```bash
git clone https://github.com/AKjat/brandkit.git && cd brandkit
npm install
cp .env.example .env.local   # then fill in DATABASE_URL and the two secrets
npm run db:migrate
npm run db:seed              # prints the showcase URLs and their edit links
npm run dev
```

Open http://localhost:3000. Brand subdomains work locally too: http://kettle-crumb.localhost:3000.

To run Postgres with Docker:

```bash
docker run -d --name brandkit-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=brandkit -p 5432:5432 postgres:16
```

### Scripts

| Command                                       | What it does                                        |
| --------------------------------------------- | --------------------------------------------------- |
| `npm run lint` / `typecheck` / `format:check` | ESLint (flat config), `tsc --noEmit`, Prettier      |
| `npm test`                                    | Jest + React Testing Library                        |
| `npm run build && npm run test:e2e`           | Playwright against the production build (port 4310) |
| `npm run db:generate`                         | New migration after changing `src/db/schema.ts`     |
| `npm run db:migrate` / `db:seed`              | Apply migrations / upsert the showcase brands       |

### Tests

- **Unit**: zod schemas, slug rules, contrast helper and auto-adjust, middleware host parsing,
  token hashing, k-means on fixture pixels, the template writer, Open-now across day boundaries,
  the `wa.me` link builder, blocked words, bot filter and AI output cleaning.
- **React Testing Library**: wizard steps, template pre-fill, validation errors, live slug check,
  preview updates, phone/desktop toggle, contrast notes, the AI writer with the model mocked,
  publish and edit flows, and the `SiteRenderer`.
- **Playwright**: onboard → view `/s/slug` → edit through the secret link → see the change; a
  reserved slug is rejected; the per-IP rate limit kicks in; plus the landing page, share image,
  cron auth and 404s.
- **CI** (GitHub Actions): a `postgres:16` service container, migrate + seed, then format, lint,
  typecheck, unit tests, build and Playwright.

## Deploy to Vercel (free)

1. **Import the repo** in Vercel: _Add New → Project → Import_ `AKjat/brandkit`. The defaults
   (Next.js, `npm run build`) are right.
2. **Add a database**: in the project, open _Storage → Create Database → Neon (Postgres)_ on the
   free plan and connect it to the project. This sets `DATABASE_URL` for you.
3. **Set environment variables** under _Settings → Environment Variables_:
   - `IP_HASH_SECRET`: a long random string, for example from `openssl rand -hex 32`
   - `CRON_SECRET`: another long random string. Vercel Cron sends it as `Authorization: Bearer …`
     to `/api/cron/expire` (scheduled daily in `vercel.json`).
   - `NEXT_PUBLIC_ROOT_DOMAIN` (optional): your own domain, if you add it with a wildcard
     `*.yourdomain.com` record, so brands are served at `slug.yourdomain.com`.
4. **Run the migration and seed** once against the Neon database, from your machine:

   ```bash
   vercel env pull .env.local   # or paste DATABASE_URL into .env.local yourself
   npm run db:migrate
   npm run db:seed
   ```

5. **Redeploy** so the build picks up the variables. Visit `/`, the three showcase brands, and
   create a test brand at `/new`.

Everything runs on free tiers with no paid APIs or keys. The on-device AI model downloads from the
Hugging Face hub into the visitor's browser and is cached there.

## Privacy and safety notes

- Stats are cookie-free daily counters per site; no IPs, user agents or identifiers are stored.
- The create rate limit stores only an HMAC of the IP, and rows older than 2 days are deleted.
- Edit tokens are shown once; only their SHA-256 hash is stored. The edit page sends
  `Referrer-Policy: no-referrer` so the token never leaks through links.
- Logos never leave the browser.

## License

MIT
