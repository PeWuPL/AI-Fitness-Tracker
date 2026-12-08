import { type NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, hasValidSessionToken } from '@/lib/auth/session';

const AUTH_ROUTES = new Set(['/login', '/register']);

/**
 * Ochrona tras po stronie Next.js (middleware / proxy w Next.js 16):
 * - `/panel/*` wymaga ważnego ciasteczka JWT `BEARER`, inaczej przekierowuje na `/login`.
 * - `/login` i `/register` przekierowują zalogowanego użytkownika na `/panel`.
 */
export function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const rawToken = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const isAuthenticated = hasValidSessionToken(rawToken);

  if (pathname === '/panel' || pathname.startsWith('/panel/')) {
    if (!isAuthenticated) {
      const loginUrl = new URL('/login', request.url);
      if (rawToken) {
        loginUrl.searchParams.set('expired', '1');
      }
      if (pathname !== '/panel' || search) {
        loginUrl.searchParams.set('next', `${pathname}${search}`);
      }

      const response = NextResponse.redirect(loginUrl);
      if (rawToken) {
        response.cookies.delete(AUTH_COOKIE_NAME);
      }
      return response;
    }
    return NextResponse.next();
  }

  if (AUTH_ROUTES.has(pathname) && isAuthenticated && searchParams.get('expired') !== '1') {
    return NextResponse.redirect(new URL('/panel', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/panel/:path*', '/login', '/register'],
};
