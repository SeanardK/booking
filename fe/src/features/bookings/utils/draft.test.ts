import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Draft, Hours } from '../types';
import {
  endOptions,
  fitsDuration,
  initialDraft,
  isPast,
  overlaps,
  pickDraft,
  startOptions,
  withDuration,
  withStart,
} from './draft';

const zone = 'Asia/Jakarta';
const hours: Hours = { opensAt: '08:00', closesAt: '18:00' };
const draft = (start: string, end: string, day = '2026-12-03'): Draft => ({ day, start, end });
const taken = [{ startsAt: '2026-12-03T03:00:00Z', endsAt: '2026-12-03T04:30:00Z' }];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-02T03:10:00Z') });
});

afterEach(() => vi.useRealTimers());

describe('options', () => {
  it('lists every half hour a booking can start', () => {
    const options = startOptions(hours);
    expect(options[0].value).toBe('08:00');
    expect(options[options.length - 1].value).toBe('17:30');
    expect(options).toHaveLength(20);
  });

  it('limits the end to four hours and to closing time', () => {
    expect(endOptions(hours, '09:00').map((option) => option.value)).toEqual([
      '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00',
    ]);
    expect(endOptions(hours, '17:00').map((option) => option.value)).toEqual(['17:30', '18:00']);
  });
});

describe('editing a draft', () => {
  it('keeps the length when the start moves', () => {
    expect(withStart(draft('09:00', '11:00'), '13:00', hours)).toEqual(draft('13:00', '15:00'));
  });

  it('clips the end to closing time when the start moves late', () => {
    expect(withStart(draft('09:00', '12:00'), '17:00', hours)).toEqual(draft('17:00', '18:00'));
  });

  it('applies a duration only when it fits before closing', () => {
    expect(fitsDuration(draft('17:00', '17:30'), 60, hours)).toBe(true);
    expect(fitsDuration(draft('17:30', '18:00'), 60, hours)).toBe(false);
    expect(withDuration(draft('09:00', '09:30'), 120).end).toBe('11:00');
  });
});

describe('initial draft', () => {
  it('starts at the next half hour inside opening hours', () => {
    expect(initialDraft(hours, zone)).toEqual({ day: '2026-12-02', start: '10:30', end: '11:30' });
  });

  it('moves to tomorrow when the room is already closed', () => {
    vi.setSystemTime(new Date('2026-12-02T12:00:00Z'));
    expect(initialDraft(hours, zone)).toEqual({ day: '2026-12-03', start: '08:00', end: '09:00' });
  });

  it('waits for opening time on an early morning', () => {
    vi.setSystemTime(new Date('2026-12-01T22:00:00Z'));
    expect(initialDraft(hours, zone)).toEqual({ day: '2026-12-02', start: '08:00', end: '09:00' });
  });
});

describe('checks', () => {
  it('flags a draft that starts in the past', () => {
    expect(isPast(draft('09:00', '10:00', '2026-12-02'), zone)).toBe(true);
    expect(isPast(draft('15:00', '16:00', '2026-12-02'), zone)).toBe(false);
  });

  it('flags a draft that touches a taken window but not one next to it', () => {
    expect(overlaps(draft('09:30', '10:30'), taken, zone)).toBe(true);
    expect(overlaps(draft('08:00', '10:00'), taken, zone)).toBe(false);
    expect(overlaps(draft('11:30', '12:30'), taken, zone)).toBe(false);
  });
});

describe('pickDraft', () => {
  it('offers one hour from the clicked slot', () => {
    expect(pickDraft('2026-12-04', 14 * 60, hours, [], zone)).toEqual(draft('14:00', '15:00', '2026-12-04'));
  });

  it('shortens to stop before the next booking', () => {
    expect(pickDraft('2026-12-03', 9 * 60, hours, taken, zone)).toEqual(draft('09:00', '10:00'));
    expect(pickDraft('2026-12-03', 9 * 60 + 30, hours, taken, zone)).toEqual(draft('09:30', '10:00'));
  });

  it('refuses a slot inside a booking, in the past, or after closing', () => {
    expect(pickDraft('2026-12-03', 10 * 60 + 30, hours, taken, zone)).toBeNull();
    expect(pickDraft('2026-12-02', 9 * 60, hours, [], zone)).toBeNull();
    expect(pickDraft('2026-12-04', 18 * 60, hours, [], zone)).toBeNull();
  });

  it('ends at closing time for the last slot', () => {
    expect(pickDraft('2026-12-04', 17 * 60 + 30, hours, [], zone)).toEqual(draft('17:30', '18:00', '2026-12-04'));
  });
});
