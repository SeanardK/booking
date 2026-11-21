import { api } from '@/lib/api/client';
import type { Resource } from '@/types/resource';
import type { RoomInput } from '../types';

export const resourcesApi = {
  list: async () => (await api.get<Resource[]>('/resources')).data,
  create: async (input: RoomInput) => (await api.post<Resource>('/resources', input)).data,
  update: async (id: number, input: RoomInput) => (await api.patch<Resource>(`/resources/${id}`, input)).data,
  remove: async (id: number) => {
    await api.delete<null>(`/resources/${id}`);
  },
};
