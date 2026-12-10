import { brandSchema } from '../brand-schema';
import { blockedFree } from './helpers';
import { fromTemplate } from '../templates';
import { VARIANTS, sanitise, writeCopy, type WriterInput } from '../writer';

const input: WriterInput = {
  name: 'Kettle & Crumb',
  category: 'cafe',
  description: 'Family-run bakery near the station.',
  keywords: ['sourdough', 'masala chai'],
  itemNames: ['Country sourdough', '', 'Cardamom bun'],
};

describe('template writer', () => {
  it('uses the owner description, name and keywords', () => {
    const out = writeCopy(input, 0);
    expect(out.tagline).toMatch(/sourdough/i);
    expect(out.about).toContain('Kettle & Crumb');
    expect(out.about).toContain('family-run bakery near the station');
    expect(out.about).toMatch(/sourdough, masala chai/);
  });

  it('writes one description per named item and skips blank ones', () => {
    const out = writeCopy(input, 0);
    expect(out.items).toHaveLength(3);
    expect(out.items[0]).toMatch(/country sourdough/i);
    expect(out.items[1]).toBe('');
  });

  it('offers different variations to cycle through', () => {
    const seen = new Set(Array.from({ length: VARIANTS }, (_, v) => writeCopy(input, v).about));
    expect(seen.size).toBe(VARIANTS);
    expect(writeCopy(input, VARIANTS).about).toBe(writeCopy(input, 0).about);
  });

  it('always produces text that passes the shared schema', () => {
    for (const category of [
      'cafe',
      'salon',
      'boutique',
      'studio',
      'tutor',
      'shop',
      'plants',
      'other',
    ] as const) {
      for (let v = 0; v < VARIANTS; v++) {
        const out = writeCopy(
          { ...input, category, description: 'a long description of the place '.repeat(12) },
          v,
        );
        const brand = {
          ...fromTemplate('cafe'),
          slug: 'writer-test',
          tagline: out.tagline,
          about: out.about,
          items: input.itemNames.map((name, i) => ({
            name: name || 'Item',
            description: out.items[i] ?? '',
            price: null,
            icon: 'star' as const,
          })),
        };
        expect(brandSchema.safeParse(brand).success).toBe(true);
        expect(blockedFree(out)).toBe(true);
      }
    }
  });

  it('works with no description or keywords', () => {
    const out = writeCopy({ ...input, description: '', keywords: [] }, 1);
    expect(out.tagline.length).toBeGreaterThan(5);
    expect(out.about.length).toBeGreaterThan(40);
  });

  it('sanitises angle brackets and whitespace', () => {
    expect(sanitise('  <b>hi</b>\n there ')).toBe('bhi/b there');
  });
});
