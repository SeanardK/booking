import { describe, expect, it } from 'vitest';
import { addDays, clock, rangeLabel, startOfWeek, weekDays } from './week';

describe('week helpers', () => {
  it('starts the week on Monday', () => {
    expect(startOfWeek('2026-12-02')).toBe('2026-11-30');
    expect(startOfWeek('2026-12-06')).toBe('2026-11-30');
    expect(startOfWeek('2026-11-30')).toBe('2026-11-30');
  });

  it('lists seven consecutive days', () => {
    expect(weekDays('2026-11-30')).toEqual([
      '2026-11-30',
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
      '2026-12-06',
    ]);
    expect(addDays('2026-12-28', 7)).toBe('2027-01-04');
  });

  it('labels a week inside one month and across two', () => {
    expect(rangeLabel('2026-12-07')).toBe('7 to 13 December');
    expect(rangeLabel('2026-11-30')).toBe('30 November to 6 December');
  });

  it('shows an instant on the wall clock of the room timezone', () => {
    expect(clock('2026-12-03T03:00:00Z', 'Asia/Jakarta')).toBe('10:00');
    expect(clock('2026-12-03T03:30:00Z', 'Asia/Makassar')).toBe('11:30');
  });
});
