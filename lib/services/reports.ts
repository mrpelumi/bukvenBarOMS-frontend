import { apiClient } from '@/lib/api/http-client'
import type { ReportPeriod, ReportSummaryResponse } from '@/lib/api/reports'

const REPORTS_SUMMARY_ENDPOINT = '/reports/summary'

export async function getReportSummary(period: ReportPeriod = 'month', date?: string) {
  const params = new URLSearchParams({ period })

  if (date) {
    params.set('date', date)
  }

  const response = await apiClient.get<ReportSummaryResponse>(
    `${REPORTS_SUMMARY_ENDPOINT}?${params.toString()}`,
  )

  return response.data
}
