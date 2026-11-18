import { dayjs, type Dayjs } from '@/lib/dayjs';

export const DAY_FORMAT = 'YYYY-MM-DD';

export function today(timezone: string): string {
  return dayjs().tz(timezone).format(DAY_FORMAT);
}

export function startOfWeek(day: string): string {
  const date = dayjs(day);
  return date.subtract((date.day() + 6) % 7, 'day').format(DAY_FORMAT);
}

export function addDays(day: string, amount: number): string {
  return dayjs(day).add(amount, 'day').format(DAY_FORMAT);
}

export function weekDays(start: string): string[] {
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

export function rangeLabel(start: string): string {
  const first = dayjs(start);
  const last = first.add(6, 'day');
  if (first.month() === last.month()) return `${first.date()} to ${last.date()} ${last.format('MMMM')}`;
  return `${first.date()} ${first.format('MMMM')} to ${last.date()} ${last.format('MMMM')}`;
}

export function dayLabel(day: string): string {
  return dayjs(day).format('dddd D MMMM');
}

export function clock(instant: string, timezone: string): string {
  return dayjs.utc(instant).tz(timezone).format('HH:mm');
}

export function minutesOfClock(value: string): number {
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}

export function startOfDay(day: string, timezone: string): Dayjs {
  return dayjs.tz(day, timezone).startOf('day');
}
