import { randomUUID } from 'crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { authCookies, getKeycloakSettings, safeRedirectPath } from '@/lib/auth/oidc'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const settings = getKeycloakSettings()

  if (!settings) {
    return NextResponse.json(
      { message: 'Keycloak is not configured. Add KEYCLOAK_URL, KEYCLOAK_REALM, and KEYCLOAK_CLIENT_ID.' },
      { status: 500 },
    )
  }

  const redirectPath = safeRedirectPath(request.nextUrl.searchParams.get('redirect'))
  const state = randomUUID()
  const callbackUrl = new URL('/api/auth/callback', request.nextUrl.origin)
  const authorizationUrl = new URL(settings.authorizationEndpoint)

  authorizationUrl.searchParams.set('client_id', settings.clientId)
  authorizationUrl.searchParams.set('redirect_uri', callbackUrl.toString())
  authorizationUrl.searchParams.set('response_type', 'code')
  authorizationUrl.searchParams.set('scope', 'openid profile email')
  authorizationUrl.searchParams.set('state', state)

  const response = NextResponse.redirect(authorizationUrl)
  const secure = process.env.NODE_ENV === 'production'
  const cookieOptions = {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure,
    path: '/',
    maxAge: 10 * 60,
  }

  response.cookies.set(authCookies.state, state, cookieOptions)
  response.cookies.set(authCookies.redirect, redirectPath, cookieOptions)

  return response
}
