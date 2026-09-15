export const authCookies = {
  accessToken: 'bar_oms_access_token',
  refreshToken: 'bar_oms_refresh_token',
  idToken: 'bar_oms_id_token',
  state: 'bar_oms_auth_state',
  redirect: 'bar_oms_auth_redirect',
} as const

export type KeycloakTokenResponse = {
  access_token: string
  expires_in?: number
  refresh_token?: string
  refresh_expires_in?: number
  id_token?: string
  token_type?: string
}

export function getKeycloakSettings() {
  const baseUrl = process.env.KEYCLOAK_URL ?? process.env.NEXT_PUBLIC_KEYCLOAK_URL
  const realm = process.env.KEYCLOAK_REALM ?? process.env.NEXT_PUBLIC_KEYCLOAK_REALM
  const clientId = process.env.KEYCLOAK_CLIENT_ID ?? process.env.NEXT_PUBLIC_KEYCLOAK_CLIENT_ID
  const clientSecret = process.env.KEYCLOAK_CLIENT_SECRET

  if (!baseUrl || !realm || !clientId) {
    return null
  }

  const issuer = `${baseUrl.replace(/\/$/, '')}/realms/${realm}`

  return {
    clientId,
    clientSecret,
    authorizationEndpoint: `${issuer}/protocol/openid-connect/auth`,
    tokenEndpoint: `${issuer}/protocol/openid-connect/token`,
    logoutEndpoint: `${issuer}/protocol/openid-connect/logout`,
  }
}

export function safeRedirectPath(value: string | null | undefined) {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value === '/login' || value.startsWith('/login/')) {
    return '/'
  }

  return value
}

export function getJwtExpiry(token: string) {
  const [, payload] = token.split('.')

  if (!payload) {
    return null
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { exp?: number }

    return typeof decoded.exp === 'number' ? decoded.exp : null
  } catch {
    return null
  }
}
