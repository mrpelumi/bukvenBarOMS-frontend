
import { NextResponse, type NextRequest } from 'next/server'
import { authCookies } from '@/lib/auth/oidc'

function isPublicPath(pathname: string) {
  return (
    pathname.startsWith('/api/auth/') ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/images/') ||
    pathname.startsWith('/favicon') ||
    pathname === '/icon.svg' ||
    pathname.endsWith('.png') ||
    pathname.endsWith('.jpg') ||
    pathname.endsWith('.jpeg') ||
    pathname.endsWith('.webp') ||
    pathname.endsWith('.ico') ||
    pathname.endsWith('.svg')
  )
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  const accessToken = request.cookies.get(authCookies.accessToken)?.value

  // Handle the root URL separately
  if (pathname === '/') {
    if (accessToken) {
      return NextResponse.redirect(
        new URL('/reports/dashboard', request.url)
      )
    }

    // Unauthenticated users can see PageHome
    return NextResponse.next()
  }

  // Redirect the old login route to Keycloak
  if (pathname === '/login' || pathname.startsWith('/login/')) {
    const loginUrl = new URL('/api/auth/login', request.url)
    loginUrl.searchParams.set('redirect', '/reports/dashboard')

    return NextResponse.redirect(loginUrl)
  }

  // Allow public resources and authentication routes
  if (isPublicPath(pathname)) {
    return NextResponse.next()
  }

  // Protect all other routes
  if (!accessToken) {
    const loginUrl = new URL('/api/auth/login', request.url)
    loginUrl.searchParams.set('redirect', `${pathname}${search}`)

    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: '/((?!_next/static|_next/image|favicon.ico).*)',
}
