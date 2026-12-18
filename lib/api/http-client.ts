import axios from 'axios'

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

let accessTokenCache: { token: string, expiresAt: number | null } | null = null
let accessTokenRequest: Promise<string | null> | null = null
let accessTokenRequestIsForced = false
let loginRedirectStarted = false

function redirectToLogin() {
  if (typeof window === 'undefined' || loginRedirectStarted) {
    return
  }

  loginRedirectStarted = true
  window.location.assign(`/api/auth/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`)
}

async function fetchAccessToken(forceRefresh: boolean) {
  const response = await fetch(forceRefresh ? '/api/auth/token?forceRefresh=1' : '/api/auth/token', { cache: 'no-store' })

  if (!response.ok) {
    accessTokenCache = null
    return null
  }

  const data = await response.json() as { accessToken?: string, expiresAt?: number | null }

  if (!data.accessToken) {
    return null
  }

  accessTokenCache = {
    token: data.accessToken,
    expiresAt: data.expiresAt ?? null,
  }

  return data.accessToken
}

async function getAccessToken(forceRefresh = false): Promise<string | null> {
  if (typeof window === 'undefined') {
    return null
  }

  if (
    !forceRefresh &&
    accessTokenCache &&
    (!accessTokenCache.expiresAt || accessTokenCache.expiresAt * 1000 - Date.now() > 30_000)
  ) {
    return accessTokenCache.token
  }

  if (accessTokenRequest) {
    if (forceRefresh && !accessTokenRequestIsForced) {
      await accessTokenRequest
      return getAccessToken(true)
    }

    return accessTokenRequest
  }

  accessTokenRequestIsForced = forceRefresh
  let pendingRequest: Promise<string | null>
  pendingRequest = fetchAccessToken(forceRefresh).finally(() => {
    if (accessTokenRequest === pendingRequest) {
      accessTokenRequest = null
      accessTokenRequestIsForced = false
    }
  })
  accessTokenRequest = pendingRequest

  return pendingRequest
}

apiClient.interceptors.request.use(async (config) => {
  const accessToken = await getAccessToken()

  if (!accessToken) {
    redirectToLogin()
    throw new axios.CanceledError('Authentication is required.', config)
  }

  config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const requestConfig = error.config as (typeof error.config & { _authRetried?: boolean }) | undefined

    if (typeof window !== 'undefined' && error.response?.status === 401 && requestConfig && !requestConfig._authRetried) {
      requestConfig._authRetried = true
      accessTokenCache = null
      const accessToken = await getAccessToken(true)

      if (!accessToken) {
        redirectToLogin()
        return Promise.reject(error)
      }

      requestConfig.headers.Authorization = `Bearer ${accessToken}`
      return apiClient.request(requestConfig)
    }

    return Promise.reject(error)
  },
)
