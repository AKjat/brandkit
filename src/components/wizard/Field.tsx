import type { ReactNode } from 'react';
import styles from './Wizard.module.scss';

type Props = {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  children: (a11y: {
    id: string;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean;
  }) => ReactNode;
};

/** Label, hint and error wired to the control with ids, so screen readers announce all three. */
export function Field({ id, label, hint, error, children }: Props) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}

export function Counter({ value, max }: { value: string; max: number }) {
  return (
    <span className={styles.counter} aria-hidden="true">
      {value.length}/{max}
    </span>
  );
}
