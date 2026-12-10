import { z } from 'zod';
import { containsBlockedWord } from './blocked';
import { CATEGORY_KEYS } from './categories';
import { isAccessible, isHex } from './contrast';
import { WEEKDAYS } from './hours';
import { ICON_KEYS } from './icons';
import { SLUG_MESSAGES, slugProblem } from './slug';
import { FONT_KEYS, LAYOUTS } from './theme';

/** Shared by the wizard (client) and the server actions, so both enforce the same rules. */

export const LIMITS = {
  name: 40,
  tagline: 80,
  about: 600,
  itemName: 40,
  itemDescription: 140,
  items: 6,
  url: 300,
  instagram: 30,
} as const;

const noHtml = (v: string) => !/[<>]/.test(v);
const clean = (v: string) => !containsBlockedWord(v);

/** Plain text: trimmed, no angle brackets, no blocked words. */
function text(max: number, label: string, required = true) {
  let s = z
    .string()
    .trim()
    .max(max, `${label} can be at most ${max} characters.`)
    .refine(noHtml, `${label} must be plain text (no < or >).`)
    .refine(clean, `${label} contains a word we do not allow.`);
  if (required) s = s.min(1, `${label} is required.`);
  return s;
}

const hex = z.string().refine(isHex, 'Use a colour like #1f3864.');
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use a time like 09:30.');

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .superRefine((v, ctx) => {
    const problem = slugProblem(v);
    if (problem) ctx.addIssue({ code: 'custom', message: SLUG_MESSAGES[problem] });
    else if (containsBlockedWord(v.replace(/-/g, ' ')))
      ctx.addIssue({ code: 'custom', message: SLUG_MESSAGES.blocked });
  });

export const themeSchema = z.object({
  colors: z
    .object({ primary: hex, background: hex, text: hex })
    .refine(isAccessible, 'These colours do not reach WCAG AA contrast (4.5:1).'),
  font: z.enum(FONT_KEYS),
  radius: z.number().int().min(0).max(24),
  layout: z.enum(LAYOUTS),
});

export const itemSchema = z.object({
  name: text(LIMITS.itemName, 'Item name'),
  description: text(LIMITS.itemDescription, 'Item description', false),
  price: z.number().min(0, 'Price cannot be negative.').max(10_000_000).nullable(),
  icon: z.enum(ICON_KEYS),
});

const dayHours = z.object({ closed: z.boolean(), open: time, close: time });

const optionalUrl = (label: string, hosts?: RegExp) =>
  z
    .string()
    .trim()
    .max(LIMITS.url)
    .refine(
      (v) => {
        if (v === '') return true;
        try {
          const u = new URL(v);
          return u.protocol === 'https:' && (!hosts || hosts.test(u.hostname));
        } catch {
          return false;
        }
      },
      hosts ? `${label} must be an https link to Google Maps.` : `${label} must be an https link.`,
    );

export const brandSchema = z.object({
  slug: slugSchema,
  name: text(LIMITS.name, 'Name'),
  tagline: text(LIMITS.tagline, 'Tagline', false),
  category: z.enum(CATEGORY_KEYS),
  theme: themeSchema,
  about: text(LIMITS.about, 'About', false),
  whatsapp: z
    .string()
    .trim()
    .refine(
      (v) => v === '' || /^\+?[\d\s()-]{8,20}$/.test(v),
      'Enter a WhatsApp number with country code, like +91 98765 43210.',
    )
    .refine((v) => v === '' || /^\d{8,15}$/.test(v.replace(/\D/g, '')), 'Use 8–15 digits.'),
  mapsUrl: optionalUrl(
    'Maps link',
    /^(maps\.app\.goo\.gl|goo\.gl|(www\.)?google\.[a-z.]+|maps\.google\.[a-z.]+)$/,
  ),
  instagram: z
    .string()
    .trim()
    .transform((v) => v.replace(/^@/, ''))
    .refine(
      (v) => v === '' || /^[a-zA-Z0-9._]{1,30}$/.test(v),
      'Instagram handle: letters, numbers, dots and underscores.',
    )
    .refine(clean, 'Instagram handle contains a word we do not allow.'),
  contactUrl: optionalUrl('Contact link'),
  hours: z.object(
    Object.fromEntries(WEEKDAYS.map((d) => [d, dayHours])) as Record<
      (typeof WEEKDAYS)[number],
      typeof dayHours
    >,
  ),
  items: z.array(itemSchema).max(LIMITS.items, `Up to ${LIMITS.items} items.`),
});

export type BrandInput = z.input<typeof brandSchema>;
export type Brand = z.output<typeof brandSchema>;
export type ItemInput = z.input<typeof itemSchema>;

/** Flatten zod issues into { "items.0.name": "message" } for showing next to fields. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.');
    out[key] ??= issue.message;
  }
  return out;
}
