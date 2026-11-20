import { api } from '@/lib/api/client';
import type { Booking, BookingPage, PageMeta, Scope } from '../types';

type Query = { scope: Scope; everyone: boolean; page: number };

export const bookingsApi = {
  create: async (resourceId: number, startsAt: string, endsAt: string) =>
    (await api.post<Booking>('/bookings', { resourceId, startsAt, endsAt })).data,
  list: async ({ scope, everyone, page }: Query): Promise<BookingPage> => {
    const params = new URLSearchParams({ scope, page: String(page) });
    if (everyone) params.set('all', '1');
    const reply = await api.get<Booking[]>(`/bookings?${params.toString()}`);
    return { items: reply.data, meta: reply.meta as PageMeta };
  },
  cancel: async (id: number) => (await api.post<Booking>(`/bookings/${id}/cancel`)).data,
};
