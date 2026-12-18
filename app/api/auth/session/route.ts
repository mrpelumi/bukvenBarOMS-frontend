import { NextResponse, type NextRequest } from 'next/server'
import {
  authCookies,
  decodeJwtClaims,
  getJwtExpiry,
  getKeycloakSettings,
  tokenCookieMaxAge,
  type KeycloakTokenResponse,
} from '@/lib/auth/oidc'
import { isAdminGroupValue, normalizeAccessValues } from '@/lib/auth/access'

export const runtime = 'nodejs'

function stringClaim(value: unknown) {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

function displayName(claims: ReturnType<typeof decodeJwtClaims>) {
  if (!claims) {
    return 'Buven'
  }

  return (
    stringClaim(claims.name) ??
    stringClaim(claims.preferred_username) ??
    stringClaim(claims.email) ??
    'Buven'
  )
}

function rolesFromClaims(claims: ReturnType<typeof decodeJwtClaims>) {
  if (!claims) {
    return []
  }

  return normalizeAccessValues([
    claims.roles,
    claims.realm_access?.roles,
    ...Object.values(claims.resource_access ?? {}).map((resource) => resource.roles),
  ].flatMap((value) => value ?? []))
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

async function currentAccessToken(request: NextRequest) {
  const accessToken = request.cookies.get(authCookies.accessToken)?.value
  const refreshToken = request.cookies.get(authCookies.refreshToken)?.value

  const expiresAt = accessToken ? getJwtExpiry(accessToken) : null
  const shouldRefresh = !accessToken || !expiresAt || expiresAt * 1000 - Date.now() < 30_000

  if (!shouldRefresh) {
    return { accessToken, response: null }
  }

  if (!refreshToken) {
    return { accessToken: null, response: null }
  }

  const refreshedTokens = await refreshAccessToken(refreshToken)

  if (!refreshedTokens) {
    return { accessToken: null, response: null }
  }

  const response = NextResponse.next()

  setTokenCookies(response, refreshedTokens)

  return { accessToken: refreshedTokens.access_token, response }
}

export async function GET(request: NextRequest) {
  const tokenResult = await currentAccessToken(request)

  if (!tokenResult.accessToken) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 })
  }

  const claims = decodeJwtClaims(tokenResult.accessToken)

  if (!claims) {
    return NextResponse.json({ message: 'Session token could not be read.' }, { status: 401 })
  }

  const expiresAt = getJwtExpiry(tokenResult.accessToken)
  const groups = normalizeAccessValues(claims.group)
  const roles = rolesFromClaims(claims)
  const response = NextResponse.json({
    subject: stringClaim(claims.sub),
    email: stringClaim(claims.email) ?? stringClaim(claims.preferred_username),
    displayName: displayName(claims),
    firstName: stringClaim(claims.given_name),
    lastName: stringClaim(claims.family_name),
    groups,
    roles,
    isAdmin: groups.some(isAdminGroupValue) || roles.some(isAdminGroupValue),
    expiresAt,
  })

  tokenResult.response?.cookies.getAll().forEach((cookie) => {
    response.cookies.set(cookie)
  })

  return response
}
