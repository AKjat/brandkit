import type { Metadata } from 'next';
import Link from 'next/link';
import { QrPoster } from '@/components/edit/QrPoster';
import { Stats } from '@/components/edit/Stats';
import { Wizard } from '@/components/wizard/Wizard';
import { slugProblem } from '@/lib/slug';
import { verifyToken } from '@/lib/token';
import { getBrand, getEditHash, isExpired, lastSevenDays } from '@/server/brands';
import styles from '../../shell.module.scss';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Edit your site',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ token?: string | string[] }>;
};

function Invalid() {
  return (
    <main className={styles.main}>
      <div className={styles.message}>
        <h1 className={styles.title}>This edit link is not valid</h1>
        <p>
          Check that you copied the whole link. Demo sites and their edit links are removed after 7
          days.
        </p>
        <p>
          <Link href="/new">Create a new site</Link>
        </p>
      </div>
    </main>
  );
}

export default async function EditPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { token: rawToken } = await searchParams;
  const token = Array.isArray(rawToken) ? rawToken[0] : rawToken;

  const shell = (body: React.ReactNode) => (
    <>
      <header className={styles.topbar}>
        <Link href="/" className={styles.logo}>
          Brandkit
        </Link>
      </header>
      {body}
    </>
  );

  if (slugProblem(slug) !== null) return shell(<Invalid />);
  const found = await getEditHash(slug);
  if (!found || !verifyToken(token, found.hash)) return shell(<Invalid />);
  const brand = await getBrand(slug);
  if (!brand || isExpired(brand)) return shell(<Invalid />);
  const stats = await lastSevenDays(found.id);
  const { isDemo: _demo, expiresAt: _exp, ...initial } = brand;
  void _demo;
  void _exp;

  return shell(
    <main className={styles.main}>
      <h1 className={styles.title}>Edit {brand.name}</h1>
      <p>
        Changes go live as soon as you save. <Link href={`/s/${slug}`}>View your site</Link>
      </p>
      <Wizard
        mode="edit"
        initial={initial}
        token={token!}
        rootDomain={process.env.NEXT_PUBLIC_ROOT_DOMAIN || undefined}
      />
      <div className={styles.grid2}>
        <section className={styles.section} aria-labelledby="poster-title">
          <h2 id="poster-title">QR poster</h2>
          <p>Print it for your counter or window. Customers scan it to open your site.</p>
          <QrPoster
            slug={slug}
            name={brand.name}
            tagline={brand.tagline}
            primary={brand.theme.colors.primary}
          />
        </section>
        <section className={styles.section} aria-labelledby="stats-title">
          <h2 id="stats-title">Last 7 days</h2>
          <Stats days={stats} />
        </section>
      </div>
    </main>,
  );
}
