import { api } from '@/lib/api/client';
import type { Resource } from '@/types/resource';
import type { Availability } from '../types';

export const calendarApi = {
  resources: async () => (await api.get<Resource[]>('/resources')).data,
  availability: async (resourceId: number, from: string, to: string) =>
    (await api.get<Availability>(`/resources/${resourceId}/availability?from=${from}&to=${to}`)).data,
};
