import { apiClient } from '@/lib/api/http-client'
import type { UserProfileResponse } from '@/lib/api/user-profile'

export async function getCurrentUserProfile() {
  const response = await apiClient.get<UserProfileResponse>('/user-profile/me')

  return response.data
}

