export type FieldErrors = Record<string, string>;

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields: FieldErrors;

  constructor(status: number, code: string, message: string, fields: FieldErrors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export type Reply<T> = { data: T; meta?: Record<string, unknown> };

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';

let csrfToken: string | null = null;

export function setCsrfToken(token: string | null) {
  csrfToken = token;
}

async function send(method: Method, path: string, body?: unknown): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (method !== 'GET' && csrfToken) headers['X-CSRF-TOKEN'] = csrfToken;
  try {
    return await fetch(`/api${path}`, {
      method,
      headers,
      credentials: 'same-origin',
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'ERR_NETWORK', 'Cannot reach the server. Check your connection and try again.');
  }
}

async function parse<T>(response: Response): Promise<Reply<T>> {
  const payload: unknown = await response.json().catch(() => null);
  const body = (payload ?? {}) as {
    data?: T;
    meta?: Record<string, unknown>;
    message?: string;
    code?: string;
    fields?: FieldErrors;
  };
  if (!response.ok) {
    throw new ApiError(
      response.status,
      body.code ?? 'ERR_INTERNAL',
      body.message ?? 'Something went wrong. Try again.',
      body.fields ?? {},
    );
  }
  return { data: body.data as T, meta: body.meta };
}

export async function request<T>(method: Method, path: string, body?: unknown): Promise<Reply<T>> {
  const first = await send(method, path, body).then((response) => parse<T>(response)).catch((error: unknown) => error);
  if (!(first instanceof ApiError) || first.code !== 'ERR_CSRF') {
    if (first instanceof Error) throw first;
    return first as Reply<T>;
  }
  const refreshed = await parse<{ csrfToken: string }>(await send('GET', '/auth/session'));
  setCsrfToken(refreshed.data.csrfToken);
  return parse<T>(await send(method, path, body));
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body ?? {}),
  patch: <T>(path: string, body: unknown) => request<T>('PATCH', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
};
