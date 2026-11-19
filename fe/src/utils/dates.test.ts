import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { addDays, clock, clockOfMinutes, minutesOfClock, nowMinutes, toOffsetIso, today } from './dates';

describe('dates', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-02T17:45:00Z') });
  });
  afterEach(() => vi.useRealTimers());

  it('reads today in the room timezone, not the browser one', () => {
    expect(today('Asia/Jakarta')).toBe('2026-12-03');
    expect(today('UTC')).toBe('2026-12-02');
    expect(nowMinutes('Asia/Jakarta')).toBe(45);
  });

  it('adds days across a year end', () => {
    expect(addDays('2026-12-28', 7)).toBe('2027-01-04');
  });

  it('converts between clock text and minutes', () => {
    expect(minutesOfClock('08:30')).toBe(510);
    expect(clockOfMinutes(510)).toBe('08:30');
    expect(clockOfMinutes(0)).toBe('00:00');
  });

  it('shows an instant on the wall clock of a timezone', () => {
    expect(clock('2026-12-03T03:00:00Z', 'Asia/Jakarta')).toBe('10:00');
  });

  it('writes an instant with the timezone offset', () => {
    expect(toOffsetIso('2026-12-03', '10:00', 'Asia/Jakarta')).toBe('2026-12-03T10:00:00+07:00');
  });
});
