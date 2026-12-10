import { luminance, rgbToHex, type Palette } from './contrast';
import type { Cluster } from './kmeans';

function saturation([r, g, b]: [number, number, number]): number {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  return max === 0 ? 0 : (max - min) / max;
}

/**
 * Turn logo colour clusters into up to three palette suggestions:
 * each colourful cluster becomes a brand colour, on the logo's lightest colour (or white)
 * with its darkest colour (or near-black) for text. Contrast is fixed later by ensureAccessible.
 */
export function palettesFromClusters(clusters: Cluster[]): Palette[] {
  if (clusters.length === 0) return [];
  const hexes = clusters.map((c) => ({
    hex: rgbToHex(c.color),
    sat: saturation(c.color),
    w: c.weight,
  }));
  const byLum = [...hexes].sort((a, b) => luminance(a.hex) - luminance(b.hex));
  const darkest = byLum[0]!.hex;
  const lightest = byLum[byLum.length - 1]!.hex;
  const background = luminance(lightest) > 0.85 ? lightest : '#ffffff';
  const text = luminance(darkest) < 0.05 ? darkest : '#1a1f2b';

  const colourful = hexes
    .filter((h) => h.sat > 0.2 && luminance(h.hex) > 0.01 && luminance(h.hex) < 0.9)
    .sort((a, b) => b.w * (0.5 + b.sat) - a.w * (0.5 + a.sat));
  const primaries = (colourful.length ? colourful : byLum.slice(0, 1))
    .slice(0, 3)
    .map((h) => h.hex);

  const seen = new Set<string>();
  return primaries
    .map((primary) => ({ primary, background, text }))
    .filter((p) => (seen.has(p.primary) ? false : (seen.add(p.primary), true)));
}
