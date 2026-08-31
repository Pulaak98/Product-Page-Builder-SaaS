import { NextRequest, NextResponse } from 'next/server';
import { verifySessionToken, SESSION_COOKIE_NAME } from '@/lib/auth';

const PUBLIC_PATHS = [
  '/login',
  '/signup',
  '/forgot-password',
  '/p',
  '/preview',
  '/track',
  '/api/auth',
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow public static assets and public API routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    PUBLIC_PATHS.some((path) => pathname.startsWith(path))
  ) {
    return NextResponse.next();
  }

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? verifySessionToken(token) : null;

  if (!session) {
    // Redirect unauthenticated user to login page
    const loginUrl = new URL('/login', req.url);
    return NextResponse.redirect(loginUrl);
  }

  // Pass session headers to downstream server actions / routes
  const response = NextResponse.next();
  response.headers.set('x-user-id', session.userId);
  response.headers.set('x-workspace-id', session.workspaceId);

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
