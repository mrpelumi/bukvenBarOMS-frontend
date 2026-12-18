'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AdminUserResponse } from '@/lib/api/admin-users'
import { createAdminUser, getAdminUsers, updateAdminUserStatus } from '@/lib/api/admin-users'

export const adminUserQueryKeys = {
  all: ['admin-users'] as const,
  list: () => [...adminUserQueryKeys.all, 'list'] as const,
}

export function useAdminUsersQuery() {
  return useQuery({ queryKey: adminUserQueryKeys.list(), queryFn: getAdminUsers })
}

export function useUpdateAdminUserMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ ownerId, enabled }: { ownerId: string; enabled: boolean }) => updateAdminUserStatus(ownerId, enabled),
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({ queryKey: adminUserQueryKeys.all })
      queryClient.setQueryData<AdminUserResponse[]>(adminUserQueryKeys.list(), (users) =>
        users?.map((user) => user.ownerId === variables.ownerId ? { ...user, enabled: variables.enabled } : user),
      )
    },
  })
}

export function useCreateAdminUserMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (email: string) => createAdminUser(email),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: adminUserQueryKeys.all })
    },
  })
}
