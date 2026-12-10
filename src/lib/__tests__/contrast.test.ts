import {
  AA,
  adjustForContrast,
  contrastRatio,
  ensureAccessible,
  hexToRgb,
  isAccessible,
  readableOn,
  rgbToHex,
} from '../contrast';
import { PRESET_PALETTES } from '../theme';

describe('contrast helpers', () => {
  it('converts hex and rgb', () => {
    expect(hexToRgb('#1f3864')).toEqual([31, 56, 100]);
    expect(rgbToHex([31, 56, 100])).toBe('#1f3864');
    expect(() => hexToRgb('red')).toThrow();
  });

  it('matches known WCAG ratios', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
  });

  it('picks a readable label colour for any background', () => {
    expect(readableOn('#1f3864')).toBe('#ffffff');
    expect(readableOn('#f2c14e')).toBe('#000000');
    for (const hex of ['#777777', '#3ddc97', '#ff0000', '#0000ff', '#808000']) {
      expect(contrastRatio(readableOn(hex), hex)).toBeGreaterThanOrEqual(AA);
    }
  });

  it('adjusts a foreground until it passes, keeping passing colours unchanged', () => {
    expect(adjustForContrast('#1f3864', '#ffffff')).toBe('#1f3864');
    const fixed = adjustForContrast('#ffcc00', '#ffffff');
    expect(contrastRatio(fixed, '#ffffff')).toBeGreaterThanOrEqual(AA);
    const light = adjustForContrast('#333333', '#111111');
    expect(contrastRatio(light, '#111111')).toBeGreaterThanOrEqual(AA);
  });
});

describe('ensureAccessible', () => {
  it('leaves good palettes alone', () => {
    for (const p of PRESET_PALETTES) {
      const r = ensureAccessible(p.colors);
      expect(r.changes).toEqual([]);
      expect(isAccessible(r.palette)).toBe(true);
    }
  });

  it('fixes and explains a low-contrast palette', () => {
    const r = ensureAccessible({ primary: '#ffd54f', background: '#ffffff', text: '#bbbbbb' });
    expect(isAccessible(r.palette)).toBe(true);
    expect(r.changes).toHaveLength(2);
    expect(r.changes[0]).toMatch(/Text colour #bbbbbb only had 1\.\d:1/);
    expect(r.changes[1]).toMatch(/Brand colour #ffd54f .* darkened/);
  });

  it('lightens colours on dark backgrounds', () => {
    const r = ensureAccessible({ primary: '#204020', background: '#101010', text: '#e0e0e0' });
    expect(r.changes[0]).toMatch(/lightened/);
    expect(isAccessible(r.palette)).toBe(true);
  });
});
