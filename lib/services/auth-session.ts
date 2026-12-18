import type { AuthSessionResponse } from '@/lib/api/auth-session'

export async function getAuthSession() {
  const response = await fetch('/api/auth/session', { cache: 'no-store' })

  if (!response.ok) {
    throw new Error('Auth session could not be loaded.')
  }

  return response.json() as Promise<AuthSessionResponse>
}
