'use client';

import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { readableOn } from '@/lib/contrast';
import styles from './QrPoster.module.scss';

type Props = { slug: string; name: string; tagline: string; primary: string };

const W = 1748; // A5 at 300 dpi
const H = 2480;

/** Draw the poster onto a canvas at print resolution, for the PNG download. */
async function renderPng(url: string, p: Props): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available.');
  const fg = readableOn(p.primary);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = p.primary;
  ctx.fillRect(0, 0, W, 620);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.font = 'bold 150px system-ui, sans-serif';
  ctx.fillText(p.name, W / 2, 330, W - 160);
  ctx.font = '64px system-ui, sans-serif';
  ctx.fillText(p.tagline, W / 2, 470, W - 160);

  const qr = new Image();
  qr.src = await QRCode.toDataURL(url, { width: 1100, margin: 1, errorCorrectionLevel: 'M' });
  await qr.decode();
  ctx.drawImage(qr, (W - 1100) / 2, 760, 1100, 1100);

  ctx.fillStyle = '#1a1f2b';
  ctx.font = 'bold 96px system-ui, sans-serif';
  ctx.fillText('Scan to see our catalogue', W / 2, 2040, W - 160);
  ctx.font = '60px system-ui, sans-serif';
  ctx.fillText('and message us on WhatsApp', W / 2, 2140, W - 160);
  ctx.fillStyle = '#4f5a6b';
  ctx.font = '48px ui-monospace, monospace';
  ctx.fillText(url.replace(/^https?:\/\//, ''), W / 2, 2330, W - 160);
  return canvas.toDataURL('image/png');
}

/** A printable A5 poster with a QR code to the brand site (PNG download + print CSS). */
export function QrPoster(props: Props) {
  const [url, setUrl] = useState('');
  const [qr, setQr] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const siteUrl = `${window.location.origin}/s/${props.slug}`;
    setUrl(siteUrl);
    QRCode.toDataURL(siteUrl, { width: 480, margin: 1, errorCorrectionLevel: 'M' })
      .then(setQr)
      .catch(() => setError('Could not create the QR code.'));
  }, [props.slug]);

  async function download() {
    try {
      const png = await renderPng(url, props);
      const a = document.createElement('a');
      a.href = png;
      a.download = `${props.slug}-poster-a5.png`;
      a.click();
    } catch {
      setError('Could not create the PNG in this browser.');
    }
  }

  return (
    <div>
      <div className={styles.actions}>
        <button type="button" className={styles.button} onClick={download} disabled={!qr}>
          Download PNG
        </button>
        <button
          type="button"
          className={styles.buttonGhost}
          onClick={() => window.print()}
          disabled={!qr}
        >
          Print (A5)
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      <div
        className={styles.poster}
        data-print-poster
        style={{
          ['--poster-primary' as string]: props.primary,
          ['--poster-on' as string]: readableOn(props.primary),
        }}
      >
        <div className={styles.head}>
          <p className={styles.name}>{props.name}</p>
          {props.tagline && <p className={styles.tagline}>{props.tagline}</p>}
        </div>
        {qr && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className={styles.qr}
            src={qr}
            alt={`QR code linking to ${url}`}
            width={240}
            height={240}
          />
        )}
        <p className={styles.cta}>Scan to see our catalogue</p>
        <p className={styles.sub}>and message us on WhatsApp</p>
        <p className={styles.url}>{url.replace(/^https?:\/\//, '')}</p>
      </div>
    </div>
  );
}
