'use client';

import { useId, useState } from 'react';
import { ensureAccessible, rgbToHex, type Palette } from '@/lib/contrast';
import { kmeans, pixelsFromImageData } from '@/lib/kmeans';
import { palettesFromClusters } from '@/lib/logo-palette';
import styles from './Wizard.module.scss';

const SIZE = 96;

async function readPixels(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    const scale = Math.min(SIZE / img.naturalWidth, SIZE / img.naturalHeight, 1);
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Canvas is not available in this browser.');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return pixelsFromImageData(ctx.getImageData(0, 0, canvas.width, canvas.height).data);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Extract a palette from a logo. The file is drawn to a canvas in this browser and
 * clustered with k-means; it is never uploaded or stored.
 */
export function LogoPalette({ onPick }: { onPick: (p: Palette) => void }) {
  const id = useId();
  const [swatches, setSwatches] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<Palette[]>([]);
  const [error, setError] = useState('');

  async function onFile(file: File | undefined) {
    setError('');
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.');
      return;
    }
    try {
      const pixels = await readPixels(file);
      if (pixels.length === 0) throw new Error('The image looks fully transparent.');
      const clusters = kmeans(pixels, 6);
      setSwatches(clusters.map((c) => rgbToHex(c.color)));
      setSuggestions(palettesFromClusters(clusters).map((p) => ensureAccessible(p).palette));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read that image.');
    }
  }

  return (
    <div className={styles.logoBox}>
      <label htmlFor={id} className={styles.label}>
        Colours from your logo
      </label>
      <p className={styles.hint} id={`${id}-hint`}>
        Your logo is read in this browser only. It is never uploaded or stored.
      </p>
      <input
        id={id}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
        aria-describedby={`${id}-hint`}
        onChange={(e) => onFile(e.target.files?.[0])}
      />
      {error && <p className={styles.error}>{error}</p>}
      {swatches.length > 0 && (
        <div aria-live="polite">
          <p className={styles.hint}>Dominant colours:</p>
          <ul className={styles.swatches} aria-label="Dominant colours">
            {swatches.map((s) => (
              <li key={s} style={{ background: s }} title={s}>
                <span className="sr-only">{s}</span>
              </li>
            ))}
          </ul>
          <p className={styles.hint}>Suggested palettes (already contrast-checked):</p>
          <div className={styles.palettes}>
            {suggestions.map((p, i) => (
              <button
                key={`${p.primary}-${i}`}
                type="button"
                className={styles.paletteButton}
                onClick={() => onPick(p)}
                style={{ background: p.background, color: p.text, borderColor: p.primary }}
              >
                <span
                  className={styles.paletteChip}
                  style={{ background: p.primary }}
                  aria-hidden="true"
                />
                Logo palette {i + 1}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
