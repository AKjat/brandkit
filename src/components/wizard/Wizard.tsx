'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createBrandAction, updateBrandAction } from '@/app/actions';
import { brandSchema, fieldErrors, type BrandInput } from '@/lib/brand-schema';
import { ensureAccessible, type Palette } from '@/lib/contrast';
import { SLUG_MESSAGES, slugProblem, slugify } from '@/lib/slug';
import { blankBrand, fromTemplate, type TemplateKey } from '@/lib/templates';
import { BasicsStep, type SlugStatus } from './BasicsStep';
import { ContentStep } from './ContentStep';
import { Preview } from './Preview';
import { Published } from './Published';
import { ReviewStep } from './ReviewStep';
import { TemplateStep } from './TemplateStep';
import { ThemeStep } from './ThemeStep';
import { STEP_FIELDS, STEP_LABELS, errorsFor, type StepKey } from './types';
import styles from './Wizard.module.scss';

type Props =
  | { mode: 'create'; rootDomain?: string }
  | { mode: 'edit'; initial: BrandInput; token: string; rootDomain?: string };

export function Wizard(props: Props) {
  const { mode } = props;
  const steps: StepKey[] =
    mode === 'create'
      ? ['template', 'basics', 'theme', 'content', 'review']
      : ['basics', 'theme', 'content', 'review'];

  const [brand, setBrand] = useState<BrandInput>(() =>
    props.mode === 'edit' ? props.initial : blankBrand(),
  );
  const [rawColors, setRawColors] = useState<Palette>(brand.theme.colors);
  const [notes, setNotes] = useState<string[]>([]);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [slugTouched, setSlugTouched] = useState(mode === 'edit');
  const [slugStatus, setSlugStatus] = useState<SlugStatus>({ state: 'idle' });
  const [submitting, setSubmitting] = useState(false);
  const [published, setPublished] = useState<{ slug: string; token: string } | null>(null);
  const [saved, setSaved] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const current = steps[step]!;

  /** Drop errors for fields that just changed; they are re-checked on Next. */
  const clearErrors = (keys: string[]) =>
    setErrors((e) => {
      const next = Object.fromEntries(
        Object.entries(e).filter(([k]) => !keys.some((p) => k === p || k.startsWith(`${p}.`))),
      );
      return Object.keys(next).length === Object.keys(e).length ? e : next;
    });

  const update = (patch: Partial<BrandInput>) => {
    setSaved(false);
    clearErrors(Object.keys(patch));
    setBrand((b) => ({ ...b, ...patch }));
  };

  /** Every palette goes through the AA check; the adjusted version is what gets saved. */
  function setColors(raw: Palette) {
    setRawColors(raw);
    const { palette, changes } = ensureAccessible(raw);
    setNotes(changes);
    setBrand((b) => ({ ...b, theme: { ...b.theme, colors: palette } }));
  }

  function setSlug(slug: string) {
    update({ slug });
  }

  function onNameChange(name: string) {
    clearErrors(slugTouched ? ['name'] : ['name', 'slug']);
    setBrand((b) => ({ ...b, name, slug: slugTouched ? b.slug : slugify(name) }));
  }

  // Live slug availability check (debounced).
  useEffect(() => {
    if (mode !== 'create') return;
    const slug = brand.slug;
    if (!slug) {
      setSlugStatus({ state: 'idle' });
      return;
    }
    const problem = slugProblem(slug);
    if (problem) {
      setSlugStatus({ state: 'unavailable', message: SLUG_MESSAGES[problem] });
      return;
    }
    setSlugStatus({ state: 'checking' });
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/slug?slug=${encodeURIComponent(slug)}`, {
          signal: ctrl.signal,
        });
        const data = (await res.json()) as { available: boolean; message?: string };
        setSlugStatus(
          data.available
            ? { state: 'available' }
            : { state: 'unavailable', message: data.message ?? SLUG_MESSAGES.taken },
        );
      } catch {
        if (!ctrl.signal.aborted) setSlugStatus({ state: 'idle' });
      }
    }, 350);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [brand.slug, mode]);

  // Move focus to the step heading on step change, for keyboard and screen reader users.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const allErrors = useMemo(() => {
    const r = brandSchema.safeParse(brand);
    return r.success ? {} : fieldErrors(r.error);
  }, [brand]);

  function validate(key: StepKey): boolean {
    const stepErrors = errorsFor(key, allErrors);
    if (key === 'basics' && mode === 'create' && slugStatus.state === 'unavailable') {
      stepErrors.slug ??= slugStatus.message;
    }
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  }

  function next() {
    if (!validate(current)) return;
    setFormError('');
    setStep((s) => Math.min(s + 1, steps.length - 1));
  }

  function back() {
    setErrors({});
    setStep((s) => Math.max(s - 1, 0));
  }

  function pickTemplate(key: TemplateKey | 'blank') {
    const b = key === 'blank' ? blankBrand() : fromTemplate(key);
    b.slug = slugify(b.name);
    setSlugTouched(false);
    setBrand(b);
    setRawColors(b.theme.colors);
    setNotes(ensureAccessible(b.theme.colors).changes);
    setStep(1);
  }

  async function submit() {
    // Validate everything; jump to the first step with a problem.
    for (const key of steps) {
      if (STEP_FIELDS[key].length && Object.keys(errorsFor(key, allErrors)).length) {
        setStep(steps.indexOf(key));
        setErrors(errorsFor(key, allErrors));
        return;
      }
    }
    setSubmitting(true);
    setFormError('');
    try {
      const result =
        props.mode === 'create'
          ? await createBrandAction(brand)
          : await updateBrandAction(brand.slug, props.token, brand);
      if (!result.ok) {
        setFormError(result.error);
        const fe = result.fieldErrors ?? {};
        const bad = steps.find((k) => Object.keys(errorsFor(k, fe)).length > 0);
        if (bad) {
          setStep(steps.indexOf(bad));
          setErrors(errorsFor(bad, fe));
        }
        return;
      }
      if (props.mode === 'create' && result.editToken) {
        setPublished({ slug: result.slug, token: result.editToken });
      } else {
        setSaved(true);
      }
    } catch {
      setFormError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (published) {
    return (
      <div className={styles.layout}>
        <div className={styles.form}>
          <Published slug={published.slug} token={published.token} rootDomain={props.rootDomain} />
        </div>
        <Preview brand={brand} />
      </div>
    );
  }

  const stepProps = { brand, update, errors, mode };

  return (
    <div className={styles.layout}>
      <div className={styles.form}>
        <nav aria-label="Wizard progress">
          <ol className={styles.progressSteps}>
            {steps.map((s, i) => (
              <li key={s} aria-current={i === step ? 'step' : undefined} data-done={i < step}>
                <span className={styles.stepNum} aria-hidden="true">
                  {i + 1}
                </span>
                {STEP_LABELS[s]}
              </li>
            ))}
          </ol>
        </nav>

        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (current === 'review') void submit();
            else next();
          }}
        >
          <h2 ref={headingRef} tabIndex={-1} className={styles.stepTitle}>
            Step {step + 1} of {steps.length}: {STEP_LABELS[current]}
          </h2>

          {Object.keys(errors).length > 0 && (
            <div role="alert" className={styles.errorSummary}>
              Please fix{' '}
              {Object.keys(errors).length === 1
                ? 'the highlighted field'
                : 'the highlighted fields'}{' '}
              before continuing.
            </div>
          )}

          {current === 'template' && <TemplateStep onPick={pickTemplate} />}
          {current === 'basics' && (
            <BasicsStep
              {...stepProps}
              slugStatus={slugStatus}
              onSlugChange={(s) => {
                setSlugTouched(true);
                setSlug(s);
              }}
              onNameChange={onNameChange}
            />
          )}
          {current === 'theme' && (
            <ThemeStep {...stepProps} rawColors={rawColors} setColors={setColors} notes={notes} />
          )}
          {current === 'content' && <ContentStep {...stepProps} />}
          {current === 'review' && <ReviewStep {...stepProps} />}

          {formError && (
            <p role="alert" className={styles.errorSummary}>
              {formError}
            </p>
          )}
          {saved && (
            <p role="status" className={styles.success}>
              Saved. <a href={`/s/${brand.slug}`}>View your site</a>
            </p>
          )}

          {current !== 'template' && (
            <div className={styles.navRow}>
              {step > 0 && (
                <button type="button" className={styles.secondaryButton} onClick={back}>
                  Back
                </button>
              )}
              {current === 'review' ? (
                <button type="submit" className={styles.primaryButton} disabled={submitting}>
                  {submitting ? 'Saving…' : mode === 'create' ? 'Publish site' : 'Save changes'}
                </button>
              ) : (
                <button type="submit" className={styles.primaryButton}>
                  Next
                </button>
              )}
              {mode === 'edit' && current !== 'review' && (
                <button
                  type="button"
                  className={styles.linkButton}
                  onClick={() => void submit()}
                  disabled={submitting}
                >
                  Save now
                </button>
              )}
            </div>
          )}
        </form>
      </div>
      {current !== 'template' && <Preview brand={brand} />}
    </div>
  );
}
