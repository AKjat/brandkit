import type { Palette } from '@/lib/contrast';
import { FONTS, FONT_KEYS, LAYOUTS, PRESET_PALETTES } from '@/lib/theme';
import { LogoPalette } from './LogoPalette';
import type { StepProps } from './types';
import styles from './Wizard.module.scss';

type Props = StepProps & {
  rawColors: Palette;
  setColors: (p: Palette) => void;
  notes: string[];
};

const COLOR_FIELDS: { key: keyof Palette; label: string }[] = [
  { key: 'primary', label: 'Brand colour' },
  { key: 'background', label: 'Background' },
  { key: 'text', label: 'Text' },
];

export function ThemeStep({ brand, update, errors, rawColors, setColors, notes }: Props) {
  const theme = brand.theme;
  const setTheme = (patch: Partial<typeof theme>) => update({ theme: { ...theme, ...patch } });

  return (
    <div className={styles.stack}>
      <LogoPalette onPick={setColors} />

      <fieldset className={styles.fieldset}>
        <legend className={styles.label}>Preset palettes</legend>
        <div className={styles.palettes}>
          {PRESET_PALETTES.map((p) => (
            <button
              key={p.name}
              type="button"
              className={styles.paletteButton}
              aria-pressed={
                rawColors.primary === p.colors.primary &&
                rawColors.background === p.colors.background
              }
              onClick={() => setColors(p.colors)}
              style={{
                background: p.colors.background,
                color: p.colors.text,
                borderColor: p.colors.primary,
              }}
            >
              <span
                className={styles.paletteChip}
                style={{ background: p.colors.primary }}
                aria-hidden="true"
              />
              {p.name}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.fieldset}>
        <legend className={styles.label}>Or pick your own</legend>
        <div className={styles.colorRow}>
          {COLOR_FIELDS.map((f) => (
            <label key={f.key} className={styles.colorField}>
              <input
                type="color"
                value={rawColors[f.key]}
                onChange={(e) => setColors({ ...rawColors, [f.key]: e.target.value })}
              />
              <span>
                {f.label}
                <span className={styles.hint}> {rawColors[f.key]}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div
        className={styles.contrast}
        role="status"
        aria-live="polite"
        data-testid="contrast-notes"
      >
        {notes.length === 0 ? (
          <p className={styles.ok}>✓ All colour pairs pass WCAG AA contrast (4.5:1).</p>
        ) : (
          <>
            <p>
              <strong>Adjusted for readability.</strong> We tweaked your colours so text stays
              readable for everyone (WCAG AA, 4.5:1):
            </p>
            <ul>
              {notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </>
        )}
        {errors['theme.colors'] && <p className={styles.error}>{errors['theme.colors']}</p>}
      </div>

      <fieldset className={styles.fieldset}>
        <legend className={styles.label}>Font</legend>
        <div className={styles.choiceRow}>
          {FONT_KEYS.map((k) => (
            <label key={k} className={styles.choice} style={{ fontFamily: FONTS[k].stack }}>
              <input
                type="radio"
                name="font"
                value={k}
                checked={theme.font === k}
                onChange={() => setTheme({ font: k })}
              />
              {FONTS[k].label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className={styles.field}>
        <label htmlFor="radius" className={styles.label}>
          Corner roundness: {theme.radius}px
        </label>
        <input
          id="radius"
          type="range"
          min={0}
          max={24}
          step={1}
          value={theme.radius}
          onChange={(e) => setTheme({ radius: Number(e.target.value) })}
        />
      </div>

      <fieldset className={styles.fieldset}>
        <legend className={styles.label}>Catalogue layout</legend>
        <div className={styles.choiceRow}>
          {LAYOUTS.map((l) => (
            <label key={l} className={styles.choice}>
              <input
                type="radio"
                name="layout"
                value={l}
                checked={theme.layout === l}
                onChange={() => setTheme({ layout: l })}
              />
              {l === 'grid' ? 'Grid' : 'List'}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
