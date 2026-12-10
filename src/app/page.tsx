import Link from 'next/link';
import { SHOWCASE } from '@/lib/showcase';
import styles from './page.module.scss';

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className={styles.topbar}>
        <span className={styles.logo}>Brandkit</span>
        <Link className={styles.topLink} href="/new">
          Create your brand
        </Link>
      </header>
      <main id="main" className={styles.main}>
        <section className={styles.hero} aria-labelledby="title">
          <p className={styles.kicker}>A portfolio demo</p>
          <h1 id="title" className={styles.title}>
            One codebase, any brand, all from data.
          </h1>
          <p className={styles.lede}>
            Brandkit turns a few answers into a small brand site with a catalogue, WhatsApp
            enquiries, opening hours and a share image. Every site below is the same React renderer
            reading a different row from Postgres: colours, fonts, layout and content are all data.
          </p>
          <div className={styles.actions}>
            <Link className={styles.primary} href="/new">
              Create your brand
            </Link>
            <a className={styles.secondary} href="#showcase">
              See the showcase
            </a>
          </div>
        </section>

        <section id="showcase" className={styles.section} aria-labelledby="showcase-title">
          <h2 id="showcase-title">Showcase brands</h2>
          <p className={styles.muted}>Three fictional brands, one codebase.</p>
          <ul className={styles.cards}>
            {SHOWCASE.map((b) => (
              <li key={b.slug}>
                <Link
                  className={styles.card}
                  href={`/s/${b.slug}`}
                  style={{
                    background: b.theme.colors.background,
                    color: b.theme.colors.text,
                    borderRadius: b.theme.radius,
                  }}
                >
                  <span
                    className={styles.swatch}
                    style={{ background: b.theme.colors.primary }}
                    aria-hidden="true"
                  />
                  <span className={styles.cardName} style={{ color: b.theme.colors.primary }}>
                    {b.name}
                  </span>
                  <span>{b.tagline}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="how-title">
          <h2 id="how-title">How it works</h2>
          <ol className={styles.steps}>
            <li>
              <strong>Pick a template</strong> for a café, salon, boutique, studio, tutor or shop,
              or start blank.
            </li>
            <li>
              <strong>Theme it</strong>: pull colours from your logo (it never leaves your browser),
              and every palette is checked and adjusted for WCAG AA contrast.
            </li>
            <li>
              <strong>Write it</strong> yourself, with the instant template writer, or with a small
              AI model that runs on your device.
            </li>
            <li>
              <strong>Publish</strong> and get a link, a subdomain, a QR poster and a private edit
              link. Demo sites are removed after 7 days.
            </li>
          </ol>
        </section>
      </main>
      <footer className={styles.footer}>
        <p>
          Open source portfolio project. All brands are fictional.{' '}
          <a href="https://github.com/AKjat/brandkit">Source on GitHub</a>
        </p>
      </footer>
    </>
  );
}
