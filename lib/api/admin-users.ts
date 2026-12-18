import { apiClient } from '@/lib/api/http-client'

export type AdminUserResponse = {
  ownerId: string
  username: string
  name: string | null
  email: string | null
  firstName: string | null
  lastName: string | null
  groups: string[]
  enabled: boolean
  createdAt: string
}

export const initialAdminUserPassword = '12345678'

export async function getAdminUsers() {
  const response = await apiClient.get<AdminUserResponse[]>('/keycloak/users')
  return response.data
}

export async function createAdminUser(email: string) {
  const response = await apiClient.post<AdminUserResponse>('/keycloak/users', { email })
  return response.data
}

export async function updateAdminUserStatus(ownerId: string, enabled: boolean) {
  const action = enabled ? 'activate' : 'disable'
  await apiClient.put(`/keycloak/users/${encodeURIComponent(ownerId)}/${action}`)
}
