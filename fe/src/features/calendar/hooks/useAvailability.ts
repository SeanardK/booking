'use client';

import { useLoad } from '@/hooks/useLoad';
import { calendarApi } from '../services/calendar-api';
import type { Availability } from '../types';

export function useAvailability(resourceId: number | null, from: string, to: string) {
  const result = useLoad<Availability | null>(
    () => (resourceId === null ? Promise.resolve(null) : calendarApi.availability(resourceId, from, to)),
    `${resourceId}:${from}:${to}`,
  );
  const current = result.data && result.data.resource.id === resourceId ? result.data : null;
  return { ...result, availability: current };
}
