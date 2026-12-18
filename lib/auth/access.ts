import type { UserProfileResponse } from '@/lib/api/user-profile'

export const nonAdminHomePath = '/sales/transactions'

export function normalizeAccessValue(value?: string | null) {
  return value
    ?.split('/')
    .filter(Boolean)
    .at(-1)
    ?.trim()
    .toLowerCase() ?? ''
}

export function normalizeAccessValues(value?: string | string[] | null) {
  const values = Array.isArray(value) ? value : value ? [value] : []

  return values
    .flatMap((item) => item.split(','))
    .map((item) => normalizeAccessValue(item))
    .filter(Boolean)
}

export function isAdminGroupValue(value?: string | null) {
  return normalizeAccessValue(value) === 'admin'
}

export function isAdminProfile(profile?: UserProfileResponse | null) {
  if (normalizeAccessValues(profile?.group).some(isAdminGroupValue)) {
    return true
  }

  return profile?.roles.some(isAdminGroupValue) ?? false
}

export function isAdminOnlyPath(pathname: string) {
  return (
    pathname === '/' ||
    pathname === '/sales' ||
    pathname.startsWith('/products/categories') ||
    pathname.startsWith('/procurement') ||
    pathname.startsWith('/expenses') ||
    pathname.startsWith('/reports')
  )
}
