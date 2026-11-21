import { clockOfMinutes } from '@/utils/dates';

export const HOUR_OPTIONS = Array.from({ length: 48 }, (_, index) => {
  const value = clockOfMinutes(index * 30);
  return { value, label: value };
});
