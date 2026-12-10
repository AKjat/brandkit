import { brandSchema, fieldErrors, slugSchema } from '../brand-schema';
import { SHOWCASE } from '../showcase';
import { TEMPLATES, blankBrand, fromTemplate } from '../templates';

const valid = () => ({ ...fromTemplate('cafe'), slug: 'morning-pour' });

describe('brandSchema', () => {
  it('accepts every showcase brand and template', () => {
    for (const b of SHOWCASE) expect(brandSchema.safeParse(b).success).toBe(true);
    for (const t of TEMPLATES) {
      const r = brandSchema.safeParse({ ...fromTemplate(t.key), slug: `t-${t.key}` });
      expect(r.success).toBe(true);
    }
  });

  it('requires a name and a valid slug', () => {
    const r = brandSchema.safeParse({ ...blankBrand(), slug: 'Bad Slug' });
    expect(r.success).toBe(false);
    const errors = fieldErrors(r.error!);
    expect(errors.name).toMatch(/required/);
    expect(errors.slug).toMatch(/lowercase/);
  });

  it('rejects reserved and blocked slugs', () => {
    expect(slugSchema.safeParse('admin').success).toBe(false);
    expect(slugSchema.safeParse('free-casino').success).toBe(false);
  });

  it('rejects HTML, over-long text and blocked words', () => {
    const html = brandSchema.safeParse({ ...valid(), about: '<script>alert(1)</script>' });
    expect(fieldErrors(html.error!).about).toMatch(/plain text/);
    const long = brandSchema.safeParse({ ...valid(), tagline: 'x'.repeat(81) });
    expect(fieldErrors(long.error!).tagline).toMatch(/at most 80/);
    const bad = brandSchema.safeParse({ ...valid(), name: 'Best Casino' });
    expect(fieldErrors(bad.error!).name).toMatch(/do not allow/);
  });

  it('limits items to six and validates each', () => {
    const item = { name: 'Thing', description: '', price: 10, icon: 'star' as const };
    const many = brandSchema.safeParse({ ...valid(), items: Array(7).fill(item) });
    expect(fieldErrors(many.error!).items).toMatch(/Up to 6/);
    const neg = brandSchema.safeParse({ ...valid(), items: [{ ...item, price: -1 }] });
    expect(fieldErrors(neg.error!)['items.0.price']).toMatch(/negative/);
  });

  it('validates contact fields', () => {
    const e = (patch: object) => {
      const r = brandSchema.safeParse({ ...valid(), ...patch });
      return r.success ? {} : fieldErrors(r.error);
    };
    expect(e({ whatsapp: '+91 98765 43210' })).toEqual({});
    expect(e({ whatsapp: '12' }).whatsapp).toBeDefined();
    expect(e({ mapsUrl: 'https://maps.app.goo.gl/abc' })).toEqual({});
    expect(e({ mapsUrl: 'https://evil.example.com' }).mapsUrl).toMatch(/Google Maps/);
    expect(e({ mapsUrl: 'http://maps.google.com' }).mapsUrl).toBeDefined();
    expect(e({ contactUrl: 'javascript:alert(1)' }).contactUrl).toBeDefined();
    expect(e({ instagram: '@kettle.crumb' })).toEqual({});
    expect(e({ instagram: 'bad handle!' }).instagram).toBeDefined();
  });

  it('strips a leading @ from Instagram handles', () => {
    expect(brandSchema.parse({ ...valid(), instagram: '@abc' }).instagram).toBe('abc');
  });

  it('rejects palettes that fail contrast', () => {
    const r = brandSchema.safeParse({
      ...valid(),
      theme: {
        ...valid().theme,
        colors: { primary: '#ffff00', background: '#ffffff', text: '#000000' },
      },
    });
    expect(fieldErrors(r.error!)['theme.colors']).toMatch(/AA/);
  });
});
