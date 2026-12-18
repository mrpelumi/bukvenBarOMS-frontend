export type UserProfileResponse = {
  id: number
  ownerId: string
  email: string | null
  displayName: string
  firstName: string | null
  lastName: string | null
  avatarUrl: string | null
  group: string | null
  roles: string[]
  lastSeenAt: string
  createdAt: string
  updatedAt: string
}

