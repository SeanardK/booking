import { NextResponse, type NextRequest } from 'next/server';
import { backendUrl } from '@/lib/env';

export function proxy(request: NextRequest) {
  const target = new URL(`${request.nextUrl.pathname}${request.nextUrl.search}`, backendUrl());
  return NextResponse.rewrite(target);
}

export const config = { matcher: '/api/:path*' };
