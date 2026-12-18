'use client'

import {
  useQuery,
  type UseQueryOptions,
} from '@tanstack/react-query'
import type { UserProfileResponse } from '@/lib/api/user-profile'
import { getCurrentUserProfile } from '@/lib/services/user-profile'

export const userProfileQueryKeys = {
  all: ['user-profile'] as const,
  me: () => [...userProfileQueryKeys.all, 'me'] as const,
}

type CurrentUserProfileQueryOptions = Omit<
  UseQueryOptions<UserProfileResponse, Error>,
  'queryKey' | 'queryFn'
>

export function useCurrentUserProfileQuery(options?: CurrentUserProfileQueryOptions) {
  return useQuery({
    queryKey: userProfileQueryKeys.me(),
    queryFn: getCurrentUserProfile,
    ...options,
  })
}

