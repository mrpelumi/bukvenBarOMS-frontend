import axios from 'axios'

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

let accessTokenCache: { token: string, expiresAt: number | null } | null = null

async function getAccessToken() {
  if (typeof window === 'undefined') {
    return null
  }

  if (
    accessTokenCache &&
    (!accessTokenCache.expiresAt || accessTokenCache.expiresAt * 1000 - Date.now() > 30_000)
  ) {
    return accessTokenCache.token
  }

  const response = await fetch('/api/auth/token', { cache: 'no-store' })

  if (!response.ok) {
    accessTokenCache = null
    window.location.assign(`/api/auth/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`)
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

apiClient.interceptors.request.use(async (config) => {
  const accessToken = await getAccessToken()

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (typeof window !== 'undefined' && error.response?.status === 401) {
      accessTokenCache = null
      window.location.assign(`/api/auth/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`)
    }

    return Promise.reject(error)
  },
)
