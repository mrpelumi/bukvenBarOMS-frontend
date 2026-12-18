import { NextResponse, type NextRequest } from 'next/server'
import { authCookies, getKeycloakSettings } from '@/lib/auth/oidc'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const settings = getKeycloakSettings()
  const idToken = request.cookies.get(authCookies.idToken)?.value
  const redirectUrl = new URL('/', request.nextUrl.origin)
  const logoutUrl = settings ? new URL(settings.logoutEndpoint) : redirectUrl

  if (settings) {
    logoutUrl.searchParams.set('post_logout_redirect_uri', redirectUrl.toString())
    logoutUrl.searchParams.set('client_id', settings.clientId)

    if (idToken) {
      logoutUrl.searchParams.set('id_token_hint', idToken)
    }
  }

  const response = NextResponse.redirect(logoutUrl)

  response.cookies.delete(authCookies.accessToken)
  response.cookies.delete(authCookies.refreshToken)
  response.cookies.delete(authCookies.idToken)
  response.cookies.delete(authCookies.state)
  response.cookies.delete(authCookies.redirect)

  return response
}
