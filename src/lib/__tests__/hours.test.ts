import { formatRange, hoursAllWeek, isOpenAt, localTime, type Hours } from '../hours';

// Asia/Kolkata is UTC+5:30 with no daylight saving. 2026-12-07 is a Monday.
const ist = (iso: string) => new Date(`${iso}+05:30`);

describe('opening hours', () => {
  const base = hoursAllWeek('09:00', '18:00', ['sun']);

  it('reads local time in Asia/Kolkata', () => {
    expect(localTime(ist('2026-12-07T10:15:00'))).toEqual({ day: 'mon', minute: 615 });
    // 20:00 UTC on Monday is already Tuesday 01:30 in India.
    expect(localTime(new Date('2026-12-07T20:00:00Z'))).toEqual({ day: 'tue', minute: 90 });
  });

  it('is open inside the range and closed outside it', () => {
    expect(isOpenAt(base, ist('2026-12-07T09:00:00'))).toBe(true);
    expect(isOpenAt(base, ist('2026-12-07T17:59:00'))).toBe(true);
    expect(isOpenAt(base, ist('2026-12-07T18:00:00'))).toBe(false);
    expect(isOpenAt(base, ist('2026-12-07T08:59:00'))).toBe(false);
  });

  it('respects closed days', () => {
    expect(isOpenAt(base, ist('2026-12-13T12:00:00'))).toBe(false); // Sunday
  });

  it('handles ranges that cross midnight', () => {
    const late: Hours = {
      ...hoursAllWeek('10:00', '18:00', ['sat']),
      fri: { closed: false, open: '18:00', close: '02:00' },
    };
    expect(isOpenAt(late, ist('2026-12-11T23:30:00'))).toBe(true); // Fri night
    expect(isOpenAt(late, ist('2026-12-12T01:30:00'))).toBe(true); // Sat early hours, though Sat is closed
    expect(isOpenAt(late, ist('2026-12-12T02:00:00'))).toBe(false);
    expect(isOpenAt(late, ist('2026-12-11T17:00:00'))).toBe(false);
  });

  it('wraps Sunday night into Monday morning', () => {
    const h: Hours = { ...base, sun: { closed: false, open: '20:00', close: '01:00' } };
    expect(isOpenAt(h, ist('2026-12-07T00:30:00'))).toBe(true); // Monday 00:30
    expect(isOpenAt(h, ist('2026-12-07T01:30:00'))).toBe(false);
  });

  it('treats equal open and close as 24 hours', () => {
    const h = hoursAllWeek('00:00', '00:00');
    expect(isOpenAt(h, ist('2026-12-07T03:00:00'))).toBe(true);
    expect(formatRange(h.mon)).toBe('Open 24 hours');
  });

  it('formats ranges', () => {
    expect(formatRange(base.mon)).toBe('09:00 – 18:00');
    expect(formatRange(base.sun)).toBe('Closed');
  });
});
