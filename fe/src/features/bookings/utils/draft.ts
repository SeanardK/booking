import { dayjs } from '@/lib/dayjs';
import { addDays, clockOfMinutes, minutesOfClock, nowMinutes, today, toOffsetIso } from '@/utils/dates';
import { MAX_MINUTES, STEP_MINUTES } from '../constants';
import type { Draft, Hours, Interval } from '../types';

export type Option = { value: string; label: string };

function range(from: number, to: number): Option[] {
  const options: Option[] = [];
  for (let minute = from; minute <= to; minute += STEP_MINUTES) {
    const text = clockOfMinutes(minute);
    options.push({ value: text, label: text });
  }
  return options;
}

export function startOptions(hours: Hours): Option[] {
  return range(minutesOfClock(hours.opensAt), minutesOfClock(hours.closesAt) - STEP_MINUTES);
}

export function endOptions(hours: Hours, start: string): Option[] {
  const from = minutesOfClock(start) + STEP_MINUTES;
  const to = Math.min(minutesOfClock(start) + MAX_MINUTES, minutesOfClock(hours.closesAt));
  return range(from, to);
}

export function durationOf(draft: Draft): number {
  return minutesOfClock(draft.end) - minutesOfClock(draft.start);
}

export function withStart(draft: Draft, start: string, hours: Hours): Draft {
  const close = minutesOfClock(hours.closesAt);
  const from = minutesOfClock(start);
  const length = Math.min(Math.max(durationOf(draft), STEP_MINUTES), MAX_MINUTES);
  return { ...draft, start, end: clockOfMinutes(Math.min(from + length, close)) };
}

export function fitsDuration(draft: Draft, minutes: number, hours: Hours): boolean {
  return minutesOfClock(draft.start) + minutes <= minutesOfClock(hours.closesAt);
}

export function withDuration(draft: Draft, minutes: number): Draft {
  return { ...draft, end: clockOfMinutes(minutesOfClock(draft.start) + minutes) };
}

export function initialDraft(hours: Hours, timezone: string): Draft {
  const open = minutesOfClock(hours.opensAt);
  const close = minutesOfClock(hours.closesAt);
  const next = Math.ceil((nowMinutes(timezone) + 1) / STEP_MINUTES) * STEP_MINUTES;
  const start = Math.max(open, next);
  if (start + STEP_MINUTES > close) {
    return { day: addDays(today(timezone), 1), start: hours.opensAt, end: clockOfMinutes(Math.min(open + 60, close)) };
  }
  return { day: today(timezone), start: clockOfMinutes(start), end: clockOfMinutes(Math.min(start + 60, close)) };
}

export function instants(draft: Draft, timezone: string) {
  return {
    start: dayjs(toOffsetIso(draft.day, draft.start, timezone)),
    end: dayjs(toOffsetIso(draft.day, draft.end, timezone)),
  };
}

export function isPast(draft: Draft, timezone: string): boolean {
  return instants(draft, timezone).start.isBefore(dayjs());
}

export function overlaps(draft: Draft, taken: Interval[], timezone: string): boolean {
  const { start, end } = instants(draft, timezone);
  return taken.some((window) => dayjs(window.startsAt).isBefore(end) && dayjs(window.endsAt).isAfter(start));
}

export function pickDraft(
  day: string,
  startMinutes: number,
  hours: Hours,
  taken: Interval[],
  timezone: string,
): Draft | null {
  const close = minutesOfClock(hours.closesAt);
  if (startMinutes < minutesOfClock(hours.opensAt) || startMinutes + STEP_MINUTES > close) return null;
  const candidate: Draft = {
    day,
    start: clockOfMinutes(startMinutes),
    end: clockOfMinutes(Math.min(startMinutes + 60, close)),
  };
  if (isPast(candidate, timezone)) return null;
  let end = minutesOfClock(candidate.end);
  while (end > startMinutes + STEP_MINUTES && overlaps({ ...candidate, end: clockOfMinutes(end) }, taken, timezone)) {
    end -= STEP_MINUTES;
  }
  const picked = { ...candidate, end: clockOfMinutes(end) };
  return overlaps(picked, taken, timezone) ? null : picked;
}
