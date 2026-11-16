import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockApi } from '@/test/server';
import { api, ApiError, setCsrfToken } from './client';

describe('api client', () => {
  beforeEach(() => setCsrfToken('old'));
  afterEach(() => vi.restoreAllMocks());

  it('sends the csrf header on writes only', async () => {
    const { calls } = mockApi(() => ({ body: { message: 'ok', data: {} } }));
    await api.get('/resources');
    await api.post('/bookings', { a: 1 });
    const headers = (index: number) => calls[index].init.headers as Record<string, string>;
    expect(headers(0)['X-CSRF-TOKEN']).toBeUndefined();
    expect(headers(1)['X-CSRF-TOKEN']).toBe('old');
  });

  it('turns an error reply into an ApiError with fields', async () => {
    mockApi(() => ({ status: 422, body: { message: 'Check', code: 'ERR_VALIDATION', fields: { email: 'Bad' } } }));
    const failure = await api.post('/auth/register', {}).catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(ApiError);
    expect((failure as ApiError).code).toBe('ERR_VALIDATION');
    expect((failure as ApiError).fields).toEqual({ email: 'Bad' });
  });

  it('refreshes the token once and retries after ERR_CSRF', async () => {
    let first = true;
    const { calls } = mockApi((url) => {
      if (url === '/api/auth/session') return { body: { message: 'ok', data: { user: null, csrfToken: 'fresh' } } };
      if (first) {
        first = false;
        return { status: 403, body: { message: 'Stale', code: 'ERR_CSRF' } };
      }
      return { body: { message: 'ok', data: { done: true } } };
    });
    const reply = await api.post<{ done: boolean }>('/bookings', {});
    expect(reply.data.done).toBe(true);
    const retry = calls[calls.length - 1].init.headers as Record<string, string>;
    expect(retry['X-CSRF-TOKEN']).toBe('fresh');
    expect(calls).toHaveLength(3);
  });

  it('reports a network failure with a readable message', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('failed'));
    const failure = await api.get('/resources').catch((error: unknown) => error);
    expect((failure as ApiError).code).toBe('ERR_NETWORK');
  });
});
