import { api, setCsrfToken } from '@/lib/api/client';
import type { SessionState } from '../types';

async function track(call: Promise<{ data: SessionState }>): Promise<SessionState> {
  const { data } = await call;
  setCsrfToken(data.csrfToken);
  return data;
}

export const authApi = {
  session: () => track(api.get<SessionState>('/auth/session')),
  login: (email: string, password: string) => track(api.post<SessionState>('/auth/login', { email, password })),
  register: (name: string, email: string, password: string) =>
    track(api.post<SessionState>('/auth/register', { name, email, password })),
  logout: () => track(api.post<SessionState>('/auth/logout')),
};
