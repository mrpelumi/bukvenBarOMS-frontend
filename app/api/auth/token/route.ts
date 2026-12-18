import { NextResponse, type NextRequest } from 'next/server'
import { authCookies, getJwtExpiry, getKeycloakSettings, tokenCookieMaxAge, type KeycloakTokenResponse } from '@/lib/auth/oidc'

export const runtime = 'nodejs'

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

async function refreshAccessToken(refreshToken: string) {
  const settings = getKeycloakSettings()

  if (!settings) {
    return null
  }

  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    client_id: settings.clientId,
    refresh_token: refreshToken,
  })

  if (settings.clientSecret) {
    body.set('client_secret', settings.clientSecret)
  }

  const response = await fetch(settings.tokenEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
    cache: 'no-store',
  })

  if (!response.ok) {
    return null
  }

  return response.json() as Promise<KeycloakTokenResponse>
}

export async function GET(request: NextRequest) {
  const forceRefresh = request.nextUrl.searchParams.get('forceRefresh') === '1'
  const accessToken = request.cookies.get(authCookies.accessToken)?.value
  const refreshToken = request.cookies.get(authCookies.refreshToken)?.value
  const expiresAt = accessToken ? getJwtExpiry(accessToken) : null
  const shouldRefresh = !expiresAt || expiresAt * 1000 - Date.now() < 30_000

  if (accessToken && !shouldRefresh && !forceRefresh) {
    return NextResponse.json({ accessToken, expiresAt })
  }

  if (!refreshToken) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 })
  }

  const refreshedTokens = await refreshAccessToken(refreshToken)

  if (!refreshedTokens) {
    const response = NextResponse.json({ message: 'Session expired' }, { status: 401 })

    response.cookies.delete(authCookies.accessToken)
    response.cookies.delete(authCookies.refreshToken)
    response.cookies.delete(authCookies.idToken)

    return response
  }

  const response = NextResponse.json({
    accessToken: refreshedTokens.access_token,
    expiresAt: getJwtExpiry(refreshedTokens.access_token),
  })

  setTokenCookies(response, refreshedTokens)

  return response
}
