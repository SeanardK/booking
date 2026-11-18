import { describe, expect, it } from 'vitest';
import type { TakenWindow } from '../types';
import { hourMarks, place } from './grid';

const zone = 'Asia/Jakarta';
const taken = (startsAt: string, endsAt: string): TakenWindow => ({ startsAt, endsAt, mine: false });

describe('place', () => {
  it('maps a booking to pixels from the opening time', () => {
    const spot = place(taken('2026-12-03T03:00:00Z', '2026-12-03T04:30:00Z'), '2026-12-03', zone, 480, 1080);
    expect(spot).toEqual({ top: 112, height: 84 });
  });

  it('ignores a booking on another local day', () => {
    expect(place(taken('2026-12-03T03:00:00Z', '2026-12-03T04:30:00Z'), '2026-12-04', zone, 480, 1080)).toBeNull();
  });

  it('uses the local day, not the UTC day', () => {
    const spot = place(taken('2026-12-02T17:30:00Z', '2026-12-02T18:30:00Z'), '2026-12-03', zone, 0, 1440);
    expect(spot).toEqual({ top: 28, height: 56 });
  });

  it('clips a booking to the opening hours', () => {
    const spot = place(taken('2026-12-02T23:30:00Z', '2026-12-03T01:00:00Z'), '2026-12-03', zone, 420, 1080);
    expect(spot).toEqual({ top: 0, height: 56 });
  });
});

describe('hourMarks', () => {
  it('labels every hour of the opening window', () => {
    const marks = hourMarks(480, 1080);
    expect(marks).toHaveLength(10);
    expect(marks[0]).toBe('08:00');
    expect(marks[9]).toBe('17:00');
  });

  it('keeps the half hour offset', () => {
    expect(hourMarks(510, 690)).toEqual(['08:30', '09:30', '10:30']);
  });
});
