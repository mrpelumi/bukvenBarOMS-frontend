export type AuthSessionResponse = {
  subject: string | null
  email: string | null
  displayName: string
  firstName: string | null
  lastName: string | null
  groups: string[]
  roles: string[]
  isAdmin: boolean
  expiresAt: number | null
}
