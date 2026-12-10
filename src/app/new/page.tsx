import type { Metadata } from 'next';
import Link from 'next/link';
import { Wizard } from '@/components/wizard/Wizard';
import styles from '../shell.module.scss';

export const metadata: Metadata = { title: 'Create your brand' };

export default function NewBrandPage() {
  return (
    <>
      <header className={styles.topbar}>
        <Link href="/" className={styles.logo}>
          Brandkit
        </Link>
      </header>
      <main className={styles.main}>
        <h1 className={styles.title}>Create your brand site</h1>
        <Wizard mode="create" rootDomain={process.env.NEXT_PUBLIC_ROOT_DOMAIN || undefined} />
      </main>
    </>
  );
}
