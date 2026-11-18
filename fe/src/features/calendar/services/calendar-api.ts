import { api } from '@/lib/api/client';
import type { Availability, Resource } from '../types';

export const calendarApi = {
  resources: async () => (await api.get<Resource[]>('/resources')).data,
  availability: async (resourceId: number, from: string, to: string) =>
    (await api.get<Availability>(`/resources/${resourceId}/availability?from=${from}&to=${to}`)).data,
};
