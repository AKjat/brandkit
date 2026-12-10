import { NextResponse, type NextRequest } from 'next/server';
import { brandSlugFromHost } from '@/lib/host';

/** Serve `slug.localhost:3000` and `slug.$NEXT_PUBLIC_ROOT_DOMAIN` from /s/slug. */
export function middleware(req: NextRequest) {
  const slug = brandSlugFromHost(req.headers.get('host'), process.env.NEXT_PUBLIC_ROOT_DOMAIN);
  if (!slug) return NextResponse.next();
  const url = req.nextUrl.clone();
  const path = url.pathname === '/' ? '' : url.pathname;
  if (path.startsWith(`/s/${slug}`)) return NextResponse.next();
  url.pathname = `/s/${slug}${path}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Assets, API routes and metadata files are shared by every host.
  matcher: ['/((?!_next/|api/|new|edit/|favicon.ico|robots.txt|writer-worker.js).*)'],
};
