import { dayjs } from '@/lib/dayjs';
import { addDays, DAY_FORMAT } from '@/utils/dates';

export function startOfWeek(day: string): string {
  const date = dayjs(day);
  return date.subtract((date.day() + 6) % 7, 'day').format(DAY_FORMAT);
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
