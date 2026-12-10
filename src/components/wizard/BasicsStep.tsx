import { CATEGORIES, CATEGORY_KEYS } from '@/lib/categories';
import { LIMITS } from '@/lib/brand-schema';
import { SLUG_MAX } from '@/lib/slug';
import { Counter, Field } from './Field';
import type { StepProps } from './types';
import styles from './Wizard.module.scss';

export type SlugStatus =
  | { state: 'idle' }
  | { state: 'checking' }
  | { state: 'available' }
  | { state: 'unavailable'; message: string };

type Props = StepProps & {
  slugStatus: SlugStatus;
  onSlugChange: (slug: string) => void;
  onNameChange: (name: string) => void;
};

export function BasicsStep({
  brand,
  update,
  errors,
  mode,
  slugStatus,
  onSlugChange,
  onNameChange,
}: Props) {
  const slugMessage =
    slugStatus.state === 'checking'
      ? 'Checking…'
      : slugStatus.state === 'available'
        ? `✓ ${brand.slug} is available`
        : slugStatus.state === 'unavailable'
          ? slugStatus.message
          : '';

  return (
    <div className={styles.stack}>
      <Field id="name" label="Business name" error={errors.name}>
        {(a) => (
          <div className={styles.withCounter}>
            <input
              {...a}
              className={styles.input}
              value={brand.name}
              maxLength={LIMITS.name}
              autoComplete="organization"
              onChange={(e) => onNameChange(e.target.value)}
            />
            <Counter value={brand.name} max={LIMITS.name} />
          </div>
        )}
      </Field>

      <Field
        id="slug"
        label="Site address"
        hint={
          mode === 'edit'
            ? 'The address cannot change after publishing.'
            : 'Lowercase letters, numbers and hyphens. Your site will live at /s/your-address.'
        }
        error={errors.slug ?? (slugStatus.state === 'unavailable' ? slugStatus.message : undefined)}
      >
        {(a) => (
          <>
            <div className={styles.slugRow}>
              <span className={styles.slugPrefix} aria-hidden="true">
                /s/
              </span>
              <input
                {...a}
                className={styles.input}
                value={brand.slug}
                maxLength={SLUG_MAX}
                readOnly={mode === 'edit'}
                spellCheck={false}
                autoCapitalize="none"
                onChange={(e) => onSlugChange(e.target.value.toLowerCase())}
              />
            </div>
            {mode === 'create' && (
              <p
                className={slugStatus.state === 'available' ? styles.ok : styles.hint}
                aria-live="polite"
                data-testid="slug-status"
              >
                {slugStatus.state === 'unavailable' ? '' : slugMessage}
              </p>
            )}
          </>
        )}
      </Field>

      <Field
        id="tagline"
        label="Tagline"
        hint="One short line under your name."
        error={errors.tagline}
      >
        {(a) => (
          <div className={styles.withCounter}>
            <input
              {...a}
              className={styles.input}
              value={brand.tagline ?? ''}
              maxLength={LIMITS.tagline}
              onChange={(e) => update({ tagline: e.target.value })}
            />
            <Counter value={brand.tagline ?? ''} max={LIMITS.tagline} />
          </div>
        )}
      </Field>

      <Field id="category" label="Category" error={errors.category}>
        {(a) => (
          <select
            {...a}
            className={styles.input}
            value={brand.category}
            onChange={(e) => update({ category: e.target.value as typeof brand.category })}
          >
            {CATEGORY_KEYS.map((k) => (
              <option key={k} value={k}>
                {CATEGORIES[k]}
              </option>
            ))}
          </select>
        )}
      </Field>
    </div>
  );
}
