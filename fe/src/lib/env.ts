const FALLBACK = 'http://localhost:3600';

export function backendUrl(value: string | undefined = process.env.BACKEND_URL): string {
  const raw = value && value.trim() !== '' ? value.trim() : FALLBACK;
  try {
    const url = new URL(raw);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('protocol');
    return url.origin;
  } catch {
    throw new Error('BACKEND_URL must be an http or https origin such as http://backend:80');
  }
}
