import { TEMPLATES, type TemplateKey } from '@/lib/templates';
import styles from './Wizard.module.scss';

type Props = { onPick: (key: TemplateKey | 'blank') => void };

export function TemplateStep({ onPick }: Props) {
  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>What kind of business is it?</legend>
      <p className={styles.hint}>
        A template fills in sample content, colours, layout, hours and items. You can change
        everything afterwards.
      </p>
      <ul className={styles.templates}>
        {TEMPLATES.map((t) => (
          <li key={t.key}>
            <button
              type="button"
              className={styles.templateCard}
              onClick={() => onPick(t.key)}
              style={{ borderTopColor: t.data.theme.colors.primary }}
            >
              <span className={styles.templateEmoji} aria-hidden="true">
                {t.emoji}
              </span>
              <span className={styles.templateName}>{t.label}</span>
              <span className={styles.templateBlurb}>{t.blurb}</span>
            </button>
          </li>
        ))}
        <li>
          <button type="button" className={styles.templateCard} onClick={() => onPick('blank')}>
            <span className={styles.templateEmoji} aria-hidden="true">
              ＋
            </span>
            <span className={styles.templateName}>Start blank</span>
            <span className={styles.templateBlurb}>An empty site with a neutral theme.</span>
          </button>
        </li>
      </ul>
    </fieldset>
  );
}
