'use client'

import {
  useQuery,
  type UseQueryOptions,
} from '@tanstack/react-query'
import type { AuthSessionResponse } from '@/lib/api/auth-session'
import { getAuthSession } from '@/lib/services/auth-session'

export const authSessionQueryKeys = {
  all: ['auth-session'] as const,
  current: () => [...authSessionQueryKeys.all, 'current'] as const,
}

type AuthSessionQueryOptions = Omit<
  UseQueryOptions<AuthSessionResponse, Error>,
  'queryKey' | 'queryFn'
>

export function useAuthSessionQuery(options?: AuthSessionQueryOptions) {
  return useQuery({
    queryKey: authSessionQueryKeys.current(),
    queryFn: getAuthSession,
    staleTime: 30_000,
    ...options,
  })
}
