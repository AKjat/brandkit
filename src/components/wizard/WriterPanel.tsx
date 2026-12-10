'use client';

import { useState } from 'react';
import { aiWrite, type AiProgress } from '@/lib/ai-writer';
import type { BrandInput } from '@/lib/brand-schema';
import { VARIANTS, writeCopy, type WriterInput, type WriterOutput } from '@/lib/writer';
import styles from './Wizard.module.scss';

type Props = {
  brand: BrandInput;
  apply: (out: WriterOutput) => void;
};

/**
 * "Write it for me" at zero cost: an instant template writer by default, and an optional
 * small language model that runs on this device (opt-in, downloaded once, then cached).
 */
export function WriterPanel({ brand, apply }: Props) {
  const [description, setDescription] = useState('');
  const [keywords, setKeywords] = useState('');
  const [variant, setVariant] = useState(0);
  const [useAi, setUseAi] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<AiProgress | null>(null);
  const [message, setMessage] = useState('');

  function input(): WriterInput {
    return {
      name: brand.name,
      category: brand.category,
      description,
      keywords: keywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean)
        .slice(0, 5),
      itemNames: brand.items.map((i) => i.name),
    };
  }

  function done(out: WriterOutput, how: string) {
    apply(out);
    const n = out.items.filter(Boolean).length;
    setMessage(
      `${how}: filled in the tagline, about text${n ? ` and ${n} item description${n === 1 ? '' : 's'}` : ''}. Edit anything you like.`,
    );
  }

  async function write(nextVariant: number) {
    setMessage('');
    if (!useAi) {
      setVariant(nextVariant);
      done(
        writeCopy(input(), nextVariant),
        `Version ${(nextVariant % VARIANTS) + 1} of ${VARIANTS}`,
      );
      return;
    }
    setBusy(true);
    setProgress({ loaded: 0, total: 0 });
    try {
      const out = await aiWrite(input(), setProgress);
      // Fall back to the template writer for anything the model left empty or we rejected.
      const fallback = writeCopy(input(), nextVariant);
      done(
        {
          tagline: out.tagline || fallback.tagline,
          about: out.about || fallback.about,
          items: out.items.map((d, i) => d || fallback.items[i] || ''),
        },
        'On-device AI',
      );
    } catch (err) {
      setMessage(
        `${err instanceof Error ? err.message : 'The on-device model failed.'} The instant writer still works: untick the AI option.`,
      );
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  const pct =
    progress && progress.total > 0 ? Math.round((progress.loaded / progress.total) * 100) : null;

  return (
    <section className={styles.writer} aria-labelledby="writer-title">
      <h3 id="writer-title" className={styles.writerTitle}>
        ✍️ Write it for me
      </h3>
      <div className={styles.field}>
        <label htmlFor="writer-desc" className={styles.label}>
          Describe your business in one line
        </label>
        <input
          id="writer-desc"
          className={styles.input}
          value={description}
          maxLength={120}
          placeholder="e.g. family-run bakery near the station"
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="writer-kw" className={styles.label}>
          Keywords (comma separated)
        </label>
        <input
          id="writer-kw"
          className={styles.input}
          value={keywords}
          maxLength={120}
          placeholder="e.g. sourdough, filter coffee, cakes"
          onChange={(e) => setKeywords(e.target.value)}
        />
      </div>
      <label className={styles.checkbox}>
        <input
          type="checkbox"
          checked={useAi}
          onChange={(e) => setUseAi(e.target.checked)}
          disabled={busy}
        />
        <span>
          Use on-device AI{' '}
          <span className={styles.hint}>
            (SmolLM2-360M, about 250 MB, downloaded once and cached; runs in your browser)
          </span>
        </span>
      </label>
      <div className={styles.buttonRow}>
        <button
          type="button"
          className={styles.secondaryButton}
          onClick={() => write(variant)}
          disabled={busy}
        >
          {busy ? 'Writing…' : 'Write it for me'}
        </button>
        {!useAi && (
          <button
            type="button"
            className={styles.linkButton}
            onClick={() => write(variant + 1)}
            disabled={busy}
          >
            Try another version
          </button>
        )}
      </div>
      {busy && (
        <div className={styles.progress}>
          <label htmlFor="ai-progress">
            {pct === null || pct >= 100
              ? `Generating on this device${progress?.device ? ` (${progress.device === 'webgpu' ? 'WebGPU' : 'WebAssembly'})` : ''}…`
              : `Downloading model: ${pct}%`}
          </label>
          <progress id="ai-progress" max={100} value={pct ?? undefined} />
        </div>
      )}
      <p role="status" aria-live="polite" className={styles.hint}>
        {message}
      </p>
    </section>
  );
}
