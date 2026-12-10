import { LIMITS, type ItemInput } from '@/lib/brand-schema';
import { WEEKDAYS, WEEKDAY_LABELS, type Weekday } from '@/lib/hours';
import { ICONS, ICON_KEYS } from '@/lib/icons';
import type { WriterOutput } from '@/lib/writer';
import { Counter, Field } from './Field';
import type { StepProps } from './types';
import { WriterPanel } from './WriterPanel';
import styles from './Wizard.module.scss';

const NEW_ITEM: ItemInput = { name: '', description: '', price: null, icon: 'star' };

export function ContentStep({ brand, update, errors }: StepProps) {
  const items = brand.items;
  const setItem = (i: number, patch: Partial<ItemInput>) =>
    update({ items: items.map((it, j) => (j === i ? { ...it, ...patch } : it)) });
  const move = (i: number, by: number) => {
    const next = [...items];
    const [it] = next.splice(i, 1);
    next.splice(i + by, 0, it!);
    update({ items: next });
  };
  const setDay = (d: Weekday, patch: Partial<(typeof brand.hours)[Weekday]>) =>
    update({ hours: { ...brand.hours, [d]: { ...brand.hours[d], ...patch } } });

  function applyWriter(out: WriterOutput) {
    update({
      tagline: out.tagline,
      about: out.about,
      items: items.map((it, i) => (out.items[i] ? { ...it, description: out.items[i]! } : it)),
    });
  }

  return (
    <div className={styles.stack}>
      <WriterPanel brand={brand} apply={applyWriter} />

      <Field
        id="about"
        label="About"
        hint="A few friendly sentences. Plain text only."
        error={errors.about}
      >
        {(a) => (
          <div className={styles.withCounter}>
            <textarea
              {...a}
              className={styles.textarea}
              rows={5}
              value={brand.about ?? ''}
              maxLength={LIMITS.about}
              onChange={(e) => update({ about: e.target.value })}
            />
            <Counter value={brand.about ?? ''} max={LIMITS.about} />
          </div>
        )}
      </Field>

      <fieldset className={styles.fieldset}>
        <legend className={styles.label}>
          Catalogue items ({items.length}/{LIMITS.items})
        </legend>
        {errors.items && <p className={styles.error}>{errors.items}</p>}
        <ol className={styles.itemList}>
          {items.map((it, i) => (
            <li key={i} className={styles.itemEditor}>
              <div className={styles.itemGrid}>
                <Field
                  id={`item-${i}-name`}
                  label={`Item ${i + 1} name`}
                  error={errors[`items.${i}.name`]}
                >
                  {(a) => (
                    <input
                      {...a}
                      className={styles.input}
                      value={it.name}
                      maxLength={LIMITS.itemName}
                      onChange={(e) => setItem(i, { name: e.target.value })}
                    />
                  )}
                </Field>
                <Field id={`item-${i}-icon`} label="Icon">
                  {(a) => (
                    <select
                      {...a}
                      className={styles.input}
                      value={it.icon}
                      onChange={(e) => setItem(i, { icon: e.target.value as ItemInput['icon'] })}
                    >
                      {ICON_KEYS.map((k) => (
                        <option key={k} value={k}>
                          {ICONS[k]} {k}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>
                <Field
                  id={`item-${i}-price`}
                  label="Price (₹, optional)"
                  error={errors[`items.${i}.price`]}
                >
                  {(a) => (
                    <input
                      {...a}
                      className={styles.input}
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="any"
                      value={it.price ?? ''}
                      onChange={(e) =>
                        setItem(i, { price: e.target.value === '' ? null : Number(e.target.value) })
                      }
                    />
                  )}
                </Field>
              </div>
              <Field
                id={`item-${i}-desc`}
                label="Description"
                error={errors[`items.${i}.description`]}
              >
                {(a) => (
                  <div className={styles.withCounter}>
                    <input
                      {...a}
                      className={styles.input}
                      value={it.description ?? ''}
                      maxLength={LIMITS.itemDescription}
                      onChange={(e) => setItem(i, { description: e.target.value })}
                    />
                    <Counter value={it.description ?? ''} max={LIMITS.itemDescription} />
                  </div>
                )}
              </Field>
              <div className={styles.buttonRow}>
                <button
                  type="button"
                  className={styles.linkButton}
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                >
                  Move up<span className="sr-only"> item {i + 1}</span>
                </button>
                <button
                  type="button"
                  className={styles.linkButton}
                  disabled={i === items.length - 1}
                  onClick={() => move(i, 1)}
                >
                  Move down<span className="sr-only"> item {i + 1}</span>
                </button>
                <button
                  type="button"
                  className={styles.dangerLink}
                  onClick={() => update({ items: items.filter((_, j) => j !== i) })}
                >
                  Remove<span className="sr-only"> item {i + 1}</span>
                </button>
              </div>
            </li>
          ))}
        </ol>
        {items.length < LIMITS.items && (
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => update({ items: [...items, { ...NEW_ITEM }] })}
          >
            Add item
          </button>
        )}
      </fieldset>

      <fieldset className={styles.fieldset}>
        <legend className={styles.label}>Contact</legend>
        <div className={styles.stack}>
          <Field
            id="whatsapp"
            label="WhatsApp number"
            hint="With country code. Visitors tap to message you; it is shown on your public site."
            error={errors.whatsapp}
          >
            {(a) => (
              <input
                {...a}
                className={styles.input}
                type="tel"
                autoComplete="tel"
                placeholder="+91 98765 43210"
                value={brand.whatsapp ?? ''}
                onChange={(e) => update({ whatsapp: e.target.value })}
              />
            )}
          </Field>
          <Field id="mapsUrl" label="Google Maps link" error={errors.mapsUrl}>
            {(a) => (
              <input
                {...a}
                className={styles.input}
                type="url"
                placeholder="https://maps.app.goo.gl/…"
                value={brand.mapsUrl ?? ''}
                onChange={(e) => update({ mapsUrl: e.target.value })}
              />
            )}
          </Field>
          <Field id="instagram" label="Instagram handle" error={errors.instagram}>
            {(a) => (
              <input
                {...a}
                className={styles.input}
                placeholder="@yourbrand"
                value={brand.instagram ?? ''}
                onChange={(e) => update({ instagram: e.target.value })}
              />
            )}
          </Field>
          <Field id="contactUrl" label="Other contact link (optional)" error={errors.contactUrl}>
            {(a) => (
              <input
                {...a}
                className={styles.input}
                type="url"
                placeholder="https://…"
                value={brand.contactUrl ?? ''}
                onChange={(e) => update({ contactUrl: e.target.value })}
              />
            )}
          </Field>
        </div>
      </fieldset>

      <fieldset className={styles.fieldset}>
        <legend className={styles.label}>Opening hours (India time)</legend>
        <table className={styles.hoursTable}>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Closed</th>
              <th scope="col">Opens</th>
              <th scope="col">Closes</th>
            </tr>
          </thead>
          <tbody>
            {WEEKDAYS.map((d) => {
              const h = brand.hours[d];
              return (
                <tr key={d}>
                  <th scope="row">{WEEKDAY_LABELS[d]}</th>
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`${WEEKDAY_LABELS[d]} closed`}
                      checked={h.closed}
                      onChange={(e) => setDay(d, { closed: e.target.checked })}
                    />
                  </td>
                  <td>
                    <input
                      type="time"
                      className={styles.input}
                      aria-label={`${WEEKDAY_LABELS[d]} opens`}
                      value={h.open}
                      disabled={h.closed}
                      onChange={(e) => setDay(d, { open: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      type="time"
                      className={styles.input}
                      aria-label={`${WEEKDAY_LABELS[d]} closes`}
                      value={h.close}
                      disabled={h.closed}
                      onChange={(e) => setDay(d, { close: e.target.value })}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className={styles.hint}>Closing after midnight is fine, e.g. 18:00 to 02:00.</p>
        {Object.entries(errors)
          .filter(([k]) => k.startsWith('hours'))
          .slice(0, 1)
          .map(([k, v]) => (
            <p key={k} className={styles.error}>
              {v}
            </p>
          ))}
      </fieldset>
    </div>
  );
}
