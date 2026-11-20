'use client';

import { useLoad } from '@/hooks/useLoad';
import { bookingsApi } from '../services/bookings-api';
import type { Scope } from '../types';

export function useBookings(scope: Scope, everyone: boolean, page: number) {
  return useLoad(() => bookingsApi.list({ scope, everyone, page }), `${scope}:${everyone}:${page}`);
}
