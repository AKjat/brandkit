import type { Rgb } from './contrast';

export type Cluster = { color: Rgb; weight: number };

function dist2(a: Rgb, b: Rgb): number {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return dr * dr + dg * dg + db * db;
}

/**
 * Small, deterministic k-means over RGB pixels. Initial centres use a k-means++ style spread
 * (always taking the farthest pixel), so the same image always gives the same palette.
 * Returns clusters sorted by how many pixels they cover, largest first.
 */
export function kmeans(pixels: Rgb[], k: number, iterations = 12): Cluster[] {
  if (pixels.length === 0 || k <= 0) return [];
  const centres: Rgb[] = [[...pixels[0]!] as Rgb];
  while (centres.length < Math.min(k, pixels.length)) {
    let best = -1;
    let bestPixel = pixels[0]!;
    for (const p of pixels) {
      let d = Infinity;
      for (const c of centres) d = Math.min(d, dist2(p, c));
      if (d > best) {
        best = d;
        bestPixel = p;
      }
    }
    if (best === 0) break; // fewer distinct colours than k
    centres.push([...bestPixel] as Rgb);
  }

  const assign = new Array<number>(pixels.length).fill(0);
  for (let it = 0; it < iterations; it++) {
    let moved = false;
    pixels.forEach((p, i) => {
      let bestIdx = 0;
      let bestD = Infinity;
      centres.forEach((c, j) => {
        const d = dist2(p, c);
        if (d < bestD) {
          bestD = d;
          bestIdx = j;
        }
      });
      if (assign[i] !== bestIdx) moved = true;
      assign[i] = bestIdx;
    });
    const sums = centres.map(() => [0, 0, 0, 0]);
    pixels.forEach((p, i) => {
      const s = sums[assign[i]!]!;
      s[0]! += p[0];
      s[1]! += p[1];
      s[2]! += p[2];
      s[3]! += 1;
    });
    sums.forEach((s, j) => {
      if (s[3]! > 0) centres[j] = [s[0]! / s[3]!, s[1]! / s[3]!, s[2]! / s[3]!];
    });
    if (!moved && it > 0) break;
  }

  const counts = centres.map(() => 0);
  for (const a of assign) counts[a]! += 1;
  return centres
    .map((c, j) => ({
      color: c.map((v) => Math.round(v)) as Rgb,
      weight: counts[j]! / pixels.length,
    }))
    .filter((c) => c.weight > 0)
    .sort((a, b) => b.weight - a.weight);
}

/** Read RGB pixels from canvas ImageData, skipping (nearly) transparent ones. */
export function pixelsFromImageData(data: Uint8ClampedArray, step = 1): Rgb[] {
  const out: Rgb[] = [];
  for (let i = 0; i < data.length; i += 4 * step) {
    if ((data[i + 3] ?? 0) < 128) continue;
    out.push([data[i]!, data[i + 1]!, data[i + 2]!]);
  }
  return out;
}
