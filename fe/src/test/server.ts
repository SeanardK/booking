import { vi } from 'vitest';

type Handler = (url: string, init: RequestInit) => { status?: number; body: unknown } | undefined;

export function mockApi(handler: Handler) {
  const calls: { url: string; init: RequestInit }[] = [];
  const spy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init = {}) => {
    const url = String(input);
    calls.push({ url, init });
    const reply = handler(url, init);
    if (!reply) throw new Error(`Unhandled request ${init.method ?? 'GET'} ${url}`);
    return new Response(JSON.stringify(reply.body), {
      status: reply.status ?? 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });
  return { calls, spy };
}

export const guestSession = { message: 'ok', data: { user: null, csrfToken: 'tok-1' } };

export const ana = { id: 1, email: 'ana@example.test', name: 'Ana', role: 'user' as const };

export const anaSession = { message: 'ok', data: { user: ana, csrfToken: 'tok-2' } };
