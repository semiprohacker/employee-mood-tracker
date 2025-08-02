import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { decrypt } from '@/lib/session';

export async function middleware(request: NextRequest) {
  // We need to get the session from the cookie manually in middleware.
  const sessionCookie = request.cookies.get('session')?.value;
  const session = sessionCookie ? await decrypt(sessionCookie) : null;

  const { pathname } = request.nextUrl;

  // Define which routes are public (for unauthenticated users)
  // and which are protected.
  const isAccessingSignInPage = pathname.startsWith('/signin');

  const isAccessingProtectedApi = pathname.startsWith('/api/auth/moods');
  const isAccessingDashboard = pathname.startsWith('/dashboard');
  const isAccessingManagerView = pathname.startsWith('/manager-view');
  const isAccessingManagerApi = pathname.startsWith('/api/auth/teamview');

  if (isAccessingSignInPage) {
    if (session) {
      // If a logged-in user tries to access the sign-in page, redirect to the dashboard.
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    // Allow access to auth pages if not logged in
    return NextResponse.next();
  }

  if (
    isAccessingDashboard ||
    isAccessingProtectedApi ||
    isAccessingManagerView ||
    isAccessingManagerApi
  ) {
    if (!session) {
      // For API routes, returning a JSON response is often better than a redirect.
      if (isAccessingProtectedApi || isAccessingManagerApi) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
      }
      // If trying to access a protected page without a session, redirect to the sign-in page.
      return NextResponse.redirect(new URL('/signin', request.url));
    }

    // Add role-based check for manager-only routes
    if (isAccessingManagerView || isAccessingManagerApi) {
      const isManager = session.designation?.toLowerCase().includes('manager');
      if (!isManager) {
        // For API, return forbidden
        if (isAccessingManagerApi) {
          return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
        }
        // For pages, redirect to the main dashboard
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    }
  }

  return NextResponse.next();
}

// Config to specify which paths the middleware should run on.
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/manager-view/:path*',
    '/api/auth/moods',
    '/api/auth/teamview',
    '/signin',
    '/signup',
  ],
};