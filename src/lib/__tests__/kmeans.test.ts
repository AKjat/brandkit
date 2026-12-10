import type { Rgb } from '../contrast';
import { kmeans, pixelsFromImageData } from '../kmeans';
import { palettesFromClusters } from '../logo-palette';
import { ensureAccessible, isAccessible } from '../contrast';

/** A fixture "logo": 60% white, 30% navy, 10% orange, with a little noise. */
function fixture(): Rgb[] {
  const px: Rgb[] = [];
  const jitter = (i: number) => (i % 5) - 2;
  for (let i = 0; i < 600; i++) px.push([253 + (jitter(i) > 0 ? 0 : jitter(i)), 254, 255]);
  for (let i = 0; i < 300; i++) px.push([31 + jitter(i), 56 + jitter(i), 100 + jitter(i)]);
  for (let i = 0; i < 100; i++) px.push([240 + jitter(i), 120 + jitter(i), 20]);
  return px;
}

describe('kmeans', () => {
  it('finds the dominant colours, largest first', () => {
    const clusters = kmeans(fixture(), 3);
    expect(clusters).toHaveLength(3);
    expect(clusters.map((c) => Math.round(c.weight * 10))).toEqual([6, 3, 1]);
    const [white, navy, orange] = clusters.map((c) => c.color);
    expect(white![0]).toBeGreaterThan(245);
    expect(navy).toEqual([31, 56, 100]);
    expect(orange![0]).toBeGreaterThan(235);
  });

  it('is deterministic and copes with fewer colours than k', () => {
    expect(kmeans(fixture(), 4)).toEqual(kmeans(fixture(), 4));
    const flat: Rgb[] = Array(10).fill([10, 20, 30]);
    expect(kmeans(flat, 5)).toEqual([{ color: [10, 20, 30], weight: 1 }]);
    expect(kmeans([], 3)).toEqual([]);
  });

  it('reads canvas pixels and skips transparent ones', () => {
    const data = new Uint8ClampedArray([255, 0, 0, 255, 0, 255, 0, 0, 0, 0, 255, 200]);
    expect(pixelsFromImageData(data)).toEqual([
      [255, 0, 0],
      [0, 0, 255],
    ]);
  });

  it('turns clusters into accessible palette suggestions', () => {
    const palettes = palettesFromClusters(kmeans(fixture(), 3));
    expect(palettes.length).toBeGreaterThanOrEqual(1);
    expect(palettes.map((p) => p.primary)).toContain('#1f3864');
    for (const p of palettes) {
      expect(p.background).toMatch(/^#f/);
      expect(isAccessible(ensureAccessible(p).palette)).toBe(true);
    }
  });
});
