import { ROW_HEIGHT, SLOT_MINUTES } from '../constants';
import type { TakenWindow } from '../types';
import { clock, minutesOfClock, startOfDay } from '@/utils/dates';
import { dayjs } from '@/lib/dayjs';

export type Placement = { top: number; height: number };

export function place(
  window: TakenWindow,
  day: string,
  timezone: string,
  openMinutes: number,
  closeMinutes: number,
): Placement | null {
  const origin = startOfDay(day, timezone);
  const start = dayjs.utc(window.startsAt).tz(timezone).diff(origin, 'minute');
  const end = dayjs.utc(window.endsAt).tz(timezone).diff(origin, 'minute');
  const from = Math.max(start, openMinutes);
  const to = Math.min(end, closeMinutes);
  if (to <= from) return null;
  return {
    top: ((from - openMinutes) / SLOT_MINUTES) * ROW_HEIGHT,
    height: ((to - from) / SLOT_MINUTES) * ROW_HEIGHT,
  };
}

export function hourMarks(openMinutes: number, closeMinutes: number): string[] {
  const marks: string[] = [];
  for (let minute = openMinutes; minute < closeMinutes; minute += 60) {
    marks.push(`${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`);
  }
  return marks;
}

export function openRange(opensAt: string, closesAt: string): { open: number; close: number } {
  return { open: minutesOfClock(opensAt), close: minutesOfClock(closesAt) };
}

export function windowText(window: TakenWindow, timezone: string): string {
  return `${clock(window.startsAt, timezone)} to ${clock(window.endsAt, timezone)}`;
}
