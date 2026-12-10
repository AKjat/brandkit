'use client';

import { useEffect } from 'react';

function send(slug: string, kind: 'view' | 'whatsapp') {
  const body = JSON.stringify({ slug, kind });
  if (typeof navigator.sendBeacon === 'function') {
    navigator.sendBeacon('/api/track', new Blob([body], { type: 'text/plain' }));
  } else {
    void fetch('/api/track', { method: 'POST', body, keepalive: true });
  }
}

/** Cookie-free visit and WhatsApp-click counting for a brand site. Renders nothing. */
export function Tracker({ slug }: { slug: string }) {
  useEffect(() => {
    send(slug, 'view');
    function onClick(e: MouseEvent) {
      const link = (e.target as Element | null)?.closest?.('a[data-track="whatsapp"]');
      if (link) send(slug, 'whatsapp');
    }
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [slug]);
  return null;
}
