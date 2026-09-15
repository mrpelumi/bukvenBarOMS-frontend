import { apiClient } from '@/lib/api/http-client'
import type { DashboardPeriod, DashboardSummaryResponse } from '@/lib/api/dashboard'

const DASHBOARD_SUMMARY_ENDPOINT = '/dashboard/summary'

export async function getDashboardSummary(period: DashboardPeriod = 'today', date?: string) {
  const params = new URLSearchParams({ period })

  if (date) {
    params.set('date', date)
  }

  const response = await apiClient.get<DashboardSummaryResponse>(
    `${DASHBOARD_SUMMARY_ENDPOINT}?${params.toString()}`,
  )

  return response.data
}
