import type { DayStat } from '@/server/brands';
import styles from './Stats.module.scss';

const dayFmt = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

/** Last 7 days of cookie-free counters, as an accessible table with inline bars. */
export function Stats({ days }: { days: DayStat[] }) {
  const max = Math.max(1, ...days.map((d) => d.views));
  const totals = days.reduce(
    (t, d) => ({ views: t.views + d.views, clicks: t.clicks + d.whatsappClicks }),
    { views: 0, clicks: 0 },
  );
  return (
    <div>
      <p className={styles.totals}>
        <span>
          <strong data-testid="views-total">{totals.views}</strong>{' '}
          {totals.views === 1 ? 'view' : 'views'}
        </span>
        <span>
          <strong>{totals.clicks}</strong> WhatsApp {totals.clicks === 1 ? 'tap' : 'taps'}
        </span>
      </p>
      <table className={styles.table}>
        <caption className="sr-only">Views and WhatsApp taps per day, last 7 days</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Views</th>
            <th scope="col">WhatsApp taps</th>
          </tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.date}>
              <th scope="row">{dayFmt.format(new Date(`${d.date}T00:00:00Z`))}</th>
              <td>
                <span
                  className={styles.bar}
                  style={{ width: `${(d.views / max) * 100}%` }}
                  aria-hidden="true"
                />
                {d.views}
              </td>
              <td>{d.whatsappClicks}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.note}>
        Counted without cookies or personal data: one daily counter per site, bots filtered out.
      </p>
    </div>
  );
}
