import { slugProblem, slugify } from '../slug';

describe('slug rules', () => {
  it('accepts lowercase words with single hyphens', () => {
    expect(slugProblem('kettle-crumb')).toBeNull();
    expect(slugProblem('shop42')).toBeNull();
  });

  it('rejects bad length, shape and reserved names', () => {
    expect(slugProblem('ab')).toBe('length');
    expect(slugProblem('a'.repeat(33))).toBe('length');
    expect(slugProblem('Kettle')).toBe('format');
    expect(slugProblem('-kettle')).toBe('format');
    expect(slugProblem('kettle--crumb')).toBe('format');
    expect(slugProblem('kettle_crumb')).toBe('format');
    expect(slugProblem('admin')).toBe('reserved');
    expect(slugProblem('new')).toBe('reserved');
    expect(slugProblem('edit')).toBe('reserved');
  });

  it('slugifies names', () => {
    expect(slugify('Kettle & Crumb')).toBe('kettle-crumb');
    expect(slugify('  Café Olé!! ')).toBe('cafe-ole');
    expect(slugify('x'.repeat(40)).length).toBe(32);
  });
});
