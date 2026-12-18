import { NextResponse, type NextRequest } from 'next/server'
import { authCookies, getKeycloakSettings, safeRedirectPath, tokenCookieMaxAge, type KeycloakTokenResponse } from '@/lib/auth/oidc'

export const runtime = 'nodejs'

function clearHandshakeCookies(response: NextResponse) {
  response.cookies.delete(authCookies.state)
  response.cookies.delete(authCookies.redirect)
}

function setTokenCookies(response: NextResponse, tokens: KeycloakTokenResponse) {
  const secure = process.env.NODE_ENV === 'production'
  const maxAge = tokenCookieMaxAge(tokens)
  const baseOptions = {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure,
    path: '/',
  }

  response.cookies.set(authCookies.accessToken, tokens.access_token, {
    ...baseOptions,
    maxAge: maxAge.accessToken,
  })

  if (tokens.refresh_token) {
    response.cookies.set(authCookies.refreshToken, tokens.refresh_token, {
      ...baseOptions,
      maxAge: maxAge.refreshToken,
    })
  }

  if (tokens.id_token) {
    response.cookies.set(authCookies.idToken, tokens.id_token, {
      ...baseOptions,
      maxAge: maxAge.idToken,
    })
  }
}

export async function GET(request: NextRequest) {
  const settings = getKeycloakSettings()
  const code = request.nextUrl.searchParams.get('code')
  const state = request.nextUrl.searchParams.get('state')
  const storedState = request.cookies.get(authCookies.state)?.value
  const redirectPath = safeRedirectPath(request.cookies.get(authCookies.redirect)?.value)

  if (!settings || !settings.clientSecret || !code || !state || !storedState || state !== storedState) {
    const loginUrl = new URL('/api/auth/login', request.url)
    loginUrl.searchParams.set('redirect', redirectPath)

    return NextResponse.redirect(loginUrl)
  }

  const callbackUrl = new URL('/api/auth/callback', request.nextUrl.origin)
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: settings.clientId,
    code,
    redirect_uri: callbackUrl.toString(),
    client_secret: settings.clientSecret,
  })

  const tokenResponse = await fetch(settings.tokenEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
    cache: 'no-store',
  })

  if (!tokenResponse.ok) {
    const loginUrl = new URL('/api/auth/login', request.url)
    loginUrl.searchParams.set('redirect', redirectPath)

    return NextResponse.redirect(loginUrl)
  }

  const tokens = await tokenResponse.json() as KeycloakTokenResponse
  const response = NextResponse.redirect(new URL(redirectPath, request.url))

  setTokenCookies(response, tokens)
  clearHandshakeCookies(response)

  return response
}
