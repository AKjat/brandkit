import Link from 'next/link';
import styles from '../../page.module.scss';

export default function BrandNotFound() {
  return (
    <main className={styles.simple}>
      <h1>This site isn’t here</h1>
      <p>It may never have existed, or it was a demo that expired after 7 days.</p>
      <p>
        <Link href="/new">Create your own brand site</Link>
      </p>
    </main>
  );
}
