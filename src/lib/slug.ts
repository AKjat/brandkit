/** Slugs that would collide with app routes or look official. */
export const RESERVED_SLUGS: ReadonlySet<string> = new Set([
  'admin',
  'api',
  'app',
  'assets',
  'blog',
  'cdn',
  'dashboard',
  'demo',
  'docs',
  'edit',
  'help',
  'login',
  'logout',
  'mail',
  'new',
  'root',
  's',
  'settings',
  'signin',
  'signup',
  'static',
  'status',
  'support',
  'www',
]);

export const SLUG_MIN = 3;
export const SLUG_MAX = 32;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type SlugProblem = 'length' | 'format' | 'reserved';

/** Returns why a slug is not allowed, or null when its shape is fine. Availability is checked separately. */
export function slugProblem(slug: string): SlugProblem | null {
  if (slug.length < SLUG_MIN || slug.length > SLUG_MAX) return 'length';
  if (!SLUG_RE.test(slug)) return 'format';
  if (RESERVED_SLUGS.has(slug)) return 'reserved';
  return null;
}

export const SLUG_MESSAGES: Record<SlugProblem | 'taken' | 'blocked', string> = {
  length: `Use ${SLUG_MIN}–${SLUG_MAX} characters.`,
  format: 'Use lowercase letters, numbers and single hyphens only.',
  reserved: 'That address is reserved. Try another.',
  taken: 'That address is already taken.',
  blocked: 'That address contains a word we do not allow.',
};

/** Turns a brand name into a slug suggestion: "Kettle & Crumb" → "kettle-crumb". */
export function slugify(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, SLUG_MAX)
    .replace(/-+$/g, '');
}
