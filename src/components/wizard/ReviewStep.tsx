import { CATEGORIES } from '@/lib/categories';
import { FONTS } from '@/lib/theme';
import type { StepProps } from './types';
import styles from './Wizard.module.scss';

export function ReviewStep({ brand, mode }: StepProps) {
  return (
    <div className={styles.stack}>
      <dl className={styles.summary}>
        <dt>Name</dt>
        <dd>{brand.name}</dd>
        <dt>Address</dt>
        <dd>/s/{brand.slug}</dd>
        <dt>Category</dt>
        <dd>{CATEGORIES[brand.category]}</dd>
        <dt>Theme</dt>
        <dd>
          {FONTS[brand.theme.font].label}, {brand.theme.layout} layout, {brand.theme.radius}px
          corners
        </dd>
        <dt>Items</dt>
        <dd>{brand.items.length}</dd>
        <dt>WhatsApp</dt>
        <dd>{brand.whatsapp || 'Not set'}</dd>
      </dl>
      {mode === 'create' && (
        <p className={styles.hint}>
          This is a demo: your site is public at its address, shows a demo banner, is hidden from
          search engines and is deleted after 7 days.
        </p>
      )}
    </div>
  );
}
