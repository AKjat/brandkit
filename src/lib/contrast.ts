/** WCAG 2.x contrast helpers and a palette auto-adjuster. */

export const AA = 4.5;

export type Rgb = [number, number, number];

const HEX_RE = /^#([0-9a-f]{6})$/i;

export function isHex(value: string): boolean {
  return HEX_RE.test(value);
}

export function hexToRgb(hex: string): Rgb {
  const m = HEX_RE.exec(hex);
  if (!m) throw new Error(`Not a #rrggbb colour: ${hex}`);
  const n = parseInt(m[1]!, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex([r, g, b]: Rgb): string {
  const to = (v: number) =>
    Math.round(Math.min(255, Math.max(0, v)))
      .toString(16)
      .padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

function channel(v: number): number {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** Black or white, whichever reads better on the colour. One of them always reaches 4.5:1. */
export function readableOn(bg: string): '#000000' | '#ffffff' {
  return contrastRatio('#ffffff', bg) >= contrastRatio('#000000', bg) ? '#ffffff' : '#000000';
}

/** Mix a colour towards black (amount > 0 means darker) or white (amount < 0 means lighter). */
function shift(hex: string, towardsBlack: boolean, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  const target = towardsBlack ? 0 : 255;
  return rgbToHex([
    r + (target - r) * amount,
    g + (target - g) * amount,
    b + (target - b) * amount,
  ]);
}

/**
 * Darken or lighten `fg` in small steps until it reaches `min` contrast against `bg`.
 * It moves away from the background's lightness, so the hue stays recognisable.
 */
export function adjustForContrast(fg: string, bg: string, min = AA): string {
  if (contrastRatio(fg, bg) >= min) return fg.toLowerCase();
  const darker = luminance(bg) > 0.18;
  for (let step = 1; step <= 20; step++) {
    const candidate = shift(fg, darker, step / 20);
    if (contrastRatio(candidate, bg) >= min) return candidate;
  }
  return darker ? '#000000' : '#ffffff';
}

export type Palette = { primary: string; background: string; text: string };

export type PaletteCheck = {
  palette: Palette;
  /** Plain-language notes on what was changed and why; empty when nothing needed fixing. */
  changes: string[];
};

/**
 * Make a palette pass WCAG AA (4.5:1) for every pairing the site uses:
 * body text on the background, the brand colour as text/links on the background,
 * and button labels (auto black/white) on the brand colour.
 */
export function ensureAccessible(input: Palette): PaletteCheck {
  const palette: Palette = {
    primary: input.primary.toLowerCase(),
    background: input.background.toLowerCase(),
    text: input.text.toLowerCase(),
  };
  const changes: string[] = [];

  const textRatio = contrastRatio(palette.text, palette.background);
  if (textRatio < AA) {
    const fixed = adjustForContrast(palette.text, palette.background);
    changes.push(
      `Text colour ${palette.text} only had ${textRatio.toFixed(1)}:1 contrast on the background, so it was changed to ${fixed} (${contrastRatio(fixed, palette.background).toFixed(1)}:1).`,
    );
    palette.text = fixed;
  }

  const brandRatio = contrastRatio(palette.primary, palette.background);
  if (brandRatio < AA) {
    const fixed = adjustForContrast(palette.primary, palette.background);
    changes.push(
      `Brand colour ${palette.primary} only had ${brandRatio.toFixed(1)}:1 contrast on the background, so it was ${luminance(fixed) < luminance(palette.primary) ? 'darkened' : 'lightened'} to ${fixed} (${contrastRatio(fixed, palette.background).toFixed(1)}:1) for headings, links and buttons.`,
    );
    palette.primary = fixed;
  }

  return { palette, changes };
}

/** True when every pairing in the palette passes AA. Used by the shared zod schema. */
export function isAccessible(p: Palette): boolean {
  return (
    contrastRatio(p.text, p.background) >= AA &&
    contrastRatio(p.primary, p.background) >= AA &&
    contrastRatio(readableOn(p.primary), p.primary) >= AA
  );
}
