import { api } from '@/lib/api/client';
import type { Booking } from '../types';

export const bookingsApi = {
  create: async (resourceId: number, startsAt: string, endsAt: string) =>
    (await api.post<Booking>('/bookings', { resourceId, startsAt, endsAt })).data,
};
