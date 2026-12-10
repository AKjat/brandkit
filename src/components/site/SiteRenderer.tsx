import Link from 'next/link';
import type { CSSProperties } from 'react';
import type { BrandInput } from '@/lib/brand-schema';
import { readableOn } from '@/lib/contrast';
import { WEEKDAYS, WEEKDAY_LABELS, formatRange, isOpenAt, localTime } from '@/lib/hours';
import { ICONS, type IconKey } from '@/lib/icons';
import { FONTS, type FontKey } from '@/lib/theme';
import { itemMessage, waLink } from '@/lib/whatsapp';
import styles from './SiteRenderer.module.scss';

export type SiteRendererProps = {
  brand: BrandInput;
  /** The moment used for "Open now"; passed in so server and preview agree and tests are stable. */
  now: Date;
  /** ISO expiry of a demo site, or null for showcase brands. */
  expiresAt?: string | null;
  /** Inside the wizard: no page-level landmarks and an h2 instead of an h1. */
  preview?: boolean;
};

const price = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

function daysLeft(expiresAt: string, now: Date): number {
  return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - now.getTime()) / 864e5));
}

/**
 * Renders any brand from data. Used by /s/[slug] and by the wizard's live preview,
 * so what owners see while editing is exactly what visitors get.
 * Hook-free, so it renders on the server and inside client components alike.
 */
export function SiteRenderer({ brand, now, expiresAt = null, preview = false }: SiteRendererProps) {
  const { colors, font, radius, layout } = brand.theme;
  const style = {
    '--bk-primary': colors.primary,
    '--bk-on-primary': readableOn(colors.primary),
    '--bk-bg': colors.background,
    '--bk-text': colors.text,
    '--bk-radius': `${radius}px`,
    '--bk-font': FONTS[font as FontKey]?.stack ?? FONTS.sans.stack,
  } as CSSProperties;

  const name = brand.name || 'Your brand';
  const wa = brand.whatsapp ? waLink(brand.whatsapp, `Hi ${name}!`) : null;
  const open = isOpenAt(brand.hours, now);
  const today = localTime(now).day;
  const instagram = brand.instagram.replace(/^@/, '');
  const Title = preview ? 'h2' : 'h1';
  const Section = preview ? 'div' : 'section';
  const Main = preview ? 'div' : 'main';
  const Sub = preview ? 'h3' : 'h2';
  const ItemTitle = preview ? 'h4' : 'h3';
  const external = { target: '_blank', rel: 'noopener noreferrer' } as const;

  return (
    <div className={styles.site} style={style} data-layout={layout} data-testid="site">
      <p className={styles.banner} role="note">
        Demo site made with{' '}
        <Link href="/new" className={styles.bannerLink}>
          Brandkit
        </Link>
        {preview
          ? ' · preview'
          : expiresAt
            ? ` · removed in ${daysLeft(expiresAt, now)} day${daysLeft(expiresAt, now) === 1 ? '' : 's'}`
            : ' · fictional showcase brand'}
      </p>

      <header className={styles.hero}>
        <div className={styles.inner}>
          <Title className={styles.name}>{name}</Title>
          {brand.tagline && <p className={styles.tagline}>{brand.tagline}</p>}
          <div className={styles.heroActions}>
            {wa && (
              <a className={styles.heroButton} href={wa} data-track="whatsapp" {...external}>
                Message us
              </a>
            )}
            {brand.mapsUrl && (
              <a className={styles.heroGhost} href={brand.mapsUrl} {...external}>
                Directions
              </a>
            )}
          </div>
        </div>
      </header>

      <Main className={styles.inner}>
        {brand.about && (
          <Section className={styles.section} aria-labelledby={preview ? undefined : 'about'}>
            <Sub id={preview ? undefined : 'about'} className={styles.heading}>
              About
            </Sub>
            <p className={styles.about}>{brand.about}</p>
          </Section>
        )}

        {brand.items.length > 0 && (
          <Section className={styles.section} aria-labelledby={preview ? undefined : 'catalogue'}>
            <Sub id={preview ? undefined : 'catalogue'} className={styles.heading}>
              Catalogue
            </Sub>
            <ul className={styles.items} data-testid="items">
              {brand.items.map((item, i) => (
                <li key={`${item.name}-${i}`} className={styles.item}>
                  <span className={styles.icon} aria-hidden="true">
                    {ICONS[item.icon as IconKey] ?? ICONS.star}
                  </span>
                  <div className={styles.itemBody}>
                    <ItemTitle className={styles.itemName}>
                      {item.name || 'Untitled item'}
                    </ItemTitle>
                    {item.description && <p className={styles.itemDesc}>{item.description}</p>}
                    <p className={styles.price}>
                      {item.price === null ? 'Ask for price' : price.format(item.price)}
                    </p>
                    {brand.whatsapp && item.name && (
                      <a
                        className={styles.itemLink}
                        href={waLink(brand.whatsapp, itemMessage(item.name))}
                        data-track="whatsapp"
                        {...external}
                      >
                        Ask about {item.name}
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section className={styles.section} aria-labelledby={preview ? undefined : 'visit'}>
          <Sub id={preview ? undefined : 'visit'} className={styles.heading}>
            Visit &amp; contact
          </Sub>
          <p className={styles.status} data-open={open}>
            <span className={styles.dot} aria-hidden="true" />
            {open ? 'Open now' : 'Closed now'}
            <span className={styles.tz}> (India time)</span>
          </p>
          <table className={styles.hours}>
            <caption className={styles.srOnly}>Opening hours</caption>
            <tbody>
              {WEEKDAYS.map((d) => (
                <tr key={d} aria-current={d === today ? 'date' : undefined}>
                  <th scope="row">{WEEKDAY_LABELS[d]}</th>
                  <td>{formatRange(brand.hours[d])}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className={styles.links}>
            {brand.mapsUrl && (
              <li>
                <a href={brand.mapsUrl} {...external}>
                  Open in Google Maps
                </a>
              </li>
            )}
            {instagram && (
              <li>
                <a href={`https://instagram.com/${instagram}`} {...external}>
                  Instagram @{instagram}
                </a>
              </li>
            )}
            {brand.contactUrl && (
              <li>
                <a href={brand.contactUrl} {...external}>
                  Contact link
                </a>
              </li>
            )}
          </ul>
        </Section>
      </Main>

      <footer className={styles.footer}>
        <div className={styles.inner}>
          <p>
            © {now.getFullYear()} {name}. A fictional demo brand.
          </p>
        </div>
      </footer>

      {wa && (
        <div className={styles.sticky}>
          <a className={styles.stickyButton} href={wa} data-track="whatsapp" {...external}>
            Message us on WhatsApp
          </a>
        </div>
      )}
    </div>
  );
}
