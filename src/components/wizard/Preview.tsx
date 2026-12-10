'use client';

import { useEffect, useState } from 'react';
import { SiteRenderer } from '@/components/site/SiteRenderer';
import type { BrandInput } from '@/lib/brand-schema';
import styles from './Wizard.module.scss';

type Device = 'phone' | 'desktop';

/** Live preview with the exact renderer used for published sites. */
export function Preview({ brand }: { brand: BrandInput }) {
  const [device, setDevice] = useState<Device>('phone');
  // Rendered after mount, so the server and client never disagree about "Open now".
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  return (
    <section className={styles.preview} aria-labelledby="preview-title">
      <div className={styles.previewBar}>
        <h2 id="preview-title" className={styles.previewTitle}>
          Live preview
        </h2>
        <div role="group" aria-label="Preview size" className={styles.toggle}>
          {(['phone', 'desktop'] as const).map((d) => (
            <button key={d} type="button" aria-pressed={device === d} onClick={() => setDevice(d)}>
              {d === 'phone' ? 'Phone' : 'Desktop'}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.frame} data-device={device} data-testid="preview-frame">
        {now && <SiteRenderer brand={brand} now={now} preview expiresAt={null} />}
      </div>
    </section>
  );
}
