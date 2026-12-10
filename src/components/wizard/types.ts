import type { BrandInput } from '@/lib/brand-schema';

export type StepKey = 'template' | 'basics' | 'theme' | 'content' | 'review';

export type StepProps = {
  brand: BrandInput;
  update: (patch: Partial<BrandInput>) => void;
  errors: Record<string, string>;
  mode: 'create' | 'edit';
};

export const STEP_LABELS: Record<StepKey, string> = {
  template: 'Template',
  basics: 'Basics',
  theme: 'Theme',
  content: 'Content',
  review: 'Review & publish',
};

/** Which schema paths each step owns, for per-step validation. */
export const STEP_FIELDS: Record<StepKey, string[]> = {
  template: [],
  basics: ['slug', 'name', 'tagline', 'category'],
  theme: ['theme'],
  content: ['about', 'items', 'whatsapp', 'mapsUrl', 'instagram', 'contactUrl', 'hours'],
  review: [],
};

export function errorsFor(step: StepKey, all: Record<string, string>): Record<string, string> {
  const prefixes = STEP_FIELDS[step];
  return Object.fromEntries(
    Object.entries(all).filter(([k]) => prefixes.some((p) => k === p || k.startsWith(`${p}.`))),
  );
}
