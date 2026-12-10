export const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export const WEEKDAY_LABELS: Record<Weekday, string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
};

export type DayHours = { closed: boolean; open: string; close: string };
export type Hours = Record<Weekday, DayHours>;

export const TIME_ZONE = 'Asia/Kolkata';

function minutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

/** Weekday and minutes-since-midnight for an instant, in the given time zone. */
export function localTime(now: Date, timeZone = TIME_ZONE): { day: Weekday; minute: number } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const day = get('weekday').toLowerCase().slice(0, 3) as Weekday;
  return { day, minute: Number(get('hour')) * 60 + Number(get('minute')) };
}

/**
 * Whether the business is open at `now` (Asia/Kolkata time by default).
 * Handles ranges that cross midnight, e.g. Fri 18:00–02:00 is open at Sat 01:30.
 * A range whose close equals its open means open all day.
 */
export function isOpenAt(hours: Hours, now: Date, timeZone = TIME_ZONE): boolean {
  const { day, minute } = localTime(now, timeZone);
  const idx = WEEKDAYS.indexOf(day);
  const today = hours[day];
  const yesterday = hours[WEEKDAYS[(idx + 6) % 7]!];

  if (!today.closed) {
    const o = minutes(today.open);
    const c = minutes(today.close);
    if (o === c) return true;
    if (o < c ? minute >= o && minute < c : minute >= o) return true;
  }
  if (!yesterday.closed) {
    const o = minutes(yesterday.open);
    const c = minutes(yesterday.close);
    if (c < o && minute < c) return true;
  }
  return false;
}

export function formatRange(d: DayHours): string {
  if (d.closed) return 'Closed';
  if (d.open === d.close) return 'Open 24 hours';
  return `${d.open} – ${d.close}`;
}

export function hoursAllWeek(open: string, close: string, closedDays: Weekday[] = []): Hours {
  return Object.fromEntries(
    WEEKDAYS.map((d) => [d, { closed: closedDays.includes(d), open, close }]),
  ) as Hours;
}
