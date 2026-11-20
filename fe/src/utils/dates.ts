import { dayjs, type Dayjs } from '@/lib/dayjs';

export const DAY_FORMAT = 'YYYY-MM-DD';

export function today(timezone: string): string {
  return dayjs().tz(timezone).format(DAY_FORMAT);
}

export function addDays(day: string, amount: number): string {
  return dayjs(day).add(amount, 'day').format(DAY_FORMAT);
}

export function dayLabel(day: string): string {
  return dayjs(day).format('dddd D MMMM');
}

export function shortDayLabel(day: string): string {
  return dayjs(day).format('ddd D MMMM');
}

export function clock(instant: string, timezone: string): string {
  return dayjs.utc(instant).tz(timezone).format('HH:mm');
}

export function minutesOfClock(value: string): number {
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}

export function clockOfMinutes(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export function startOfDay(day: string, timezone: string): Dayjs {
  return dayjs.tz(day, timezone).startOf('day');
}

export function nowMinutes(timezone: string): number {
  const now = dayjs().tz(timezone);
  return now.hour() * 60 + now.minute();
}

export function toOffsetIso(day: string, time: string, timezone: string): string {
  return dayjs.tz(`${day} ${time}`, 'YYYY-MM-DD HH:mm', timezone).format();
}

export function inZone(instant: string, timezone: string): Dayjs {
  return dayjs.utc(instant).tz(timezone);
}
