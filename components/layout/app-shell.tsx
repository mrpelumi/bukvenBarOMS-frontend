'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { isAdminOnlyPath, nonAdminHomePath } from '@/lib/auth/access'
import { useAuthSessionQuery } from '@/lib/query/auth-session'
import { useCurrentUserProfileQuery } from '@/lib/query/user-profile'
import { Sidebar } from './sidebar'
import { Topbar } from './topbar'

type Props = {
  children: React.ReactNode
}

export function AppShell({ children }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const authSessionQuery = useAuthSessionQuery()
  const userProfileQuery = useCurrentUserProfileQuery({
    enabled: authSessionQuery.isSuccess,
    retry: false,
  })
  const userProfile = userProfileQuery.data
  const hasResolvedSession = Boolean(authSessionQuery.data)
  const isAdmin = authSessionQuery.data?.isAdmin ?? false
  const isAdminOnlyRoute = isAdminOnlyPath(pathname)
  const shouldRedirect = hasResolvedSession && isAdminOnlyRoute && !isAdmin

  const isQuietHeader =
    pathname.startsWith('/sales') ||
    pathname.startsWith('/products/new') ||
    pathname.startsWith('/products/')

  useEffect(() => {
    if (shouldRedirect) {
      router.replace(nonAdminHomePath)
    }
  }, [router, shouldRedirect])

  const shellContent = (() => {
    if (hasResolvedSession && authSessionQuery.isFetching) {
      return <div className="table-empty">Refreshing your session...</div>
    }

    if (!hasResolvedSession && authSessionQuery.isLoading) {
      return <div className="table-empty">Loading your session...</div>
    }

    if (!hasResolvedSession && authSessionQuery.isError) {
      return <div className="table-empty">Your session could not be loaded. Please sign out and try again.</div>
    }

    if (shouldRedirect) {
      return <div className="table-empty">Redirecting to your sales workspace...</div>
    }

    if (!hasResolvedSession) {
      return <div className="table-empty">Loading your session...</div>
    }

    return children
  })()

  return (
    <div className={`app-shell ${isQuietHeader ? 'quiet-header-shell' : ''}`}>
      {hasResolvedSession && !authSessionQuery.isFetching && <Sidebar isAdmin={isAdmin} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />}
      {hasResolvedSession && !authSessionQuery.isFetching && mobileOpen && (
        <button className="scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />
      )}
      <div className="main-area">
        <Topbar onOpenMenu={() => setMobileOpen(true)} userProfile={userProfile} isAdmin={isAdmin} />
        <main className="content">{shellContent}</main>
      </div>
    </div>
  )
}
