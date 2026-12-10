'use client';

import { useEffect, useState } from 'react';
import styles from './Wizard.module.scss';

type Props = { slug: string; token: string; rootDomain?: string };

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={styles.linkButton}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? 'Copied' : `Copy ${label}`}
    </button>
  );
}

export function Published({ slug, token, rootDomain }: Props) {
  const [origin, setOrigin] = useState('');
  useEffect(() => setOrigin(window.location.origin), []);

  const sitePath = `/s/${slug}`;
  const editPath = `/edit/${slug}?token=${encodeURIComponent(token)}`;
  const port = origin ? new URL(origin).port : '';
  const subdomain = rootDomain
    ? `https://${slug}.${rootDomain}`
    : `http://${slug}.localhost${port ? `:${port}` : ''}`;

  return (
    <section className={styles.published} aria-labelledby="published-title" tabIndex={-1}>
      <h2 id="published-title">🎉 Your site is live</h2>
      <ul className={styles.linkList}>
        <li>
          <strong>Site:</strong>{' '}
          <a href={sitePath} data-testid="site-link">
            {origin}
            {sitePath}
          </a>
        </li>
        <li>
          <strong>Subdomain:</strong> <a href={subdomain}>{subdomain}</a>
          {!rootDomain && <span className={styles.hint}> (works locally)</span>}
        </li>
        <li className={styles.secret}>
          <strong>Secret edit link:</strong>{' '}
          <a href={editPath} data-testid="edit-link">
            {origin}
            {editPath}
          </a>{' '}
          <CopyButton text={`${origin}${editPath}`} label="edit link" />
          <p className={styles.hint}>
            Save this link now: it is the only way to edit your site. We store only a hash of the
            token, so we cannot show it again.
          </p>
        </li>
      </ul>
    </section>
  );
}
