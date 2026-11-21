import { describe, expect, it } from 'vitest';
import { backendUrl } from './env';

describe('backendUrl', () => {
  it('falls back to the local backend when unset or blank', () => {
    expect(backendUrl(undefined)).toBe('http://localhost:3600');
    expect(backendUrl('  ')).toBe('http://localhost:3600');
  });

  it('keeps only the origin so a stray path cannot leak into proxied requests', () => {
    expect(backendUrl('http://backend:80/api')).toBe('http://backend');
    expect(backendUrl('https://booking.example.test/')).toBe('https://booking.example.test');
  });

  it('rejects values that are not an http origin', () => {
    expect(() => backendUrl('backend:80')).toThrow('BACKEND_URL');
    expect(() => backendUrl('ftp://backend')).toThrow('BACKEND_URL');
    expect(() => backendUrl('not a url')).toThrow('BACKEND_URL');
  });
});
