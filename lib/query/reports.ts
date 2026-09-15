'use client'

import {
  useQuery,
  type UseQueryOptions,
} from '@tanstack/react-query'
import type { ReportPeriod, ReportSummaryResponse } from '@/lib/api/reports'
import { getReportSummary } from '@/lib/services/reports'

export const reportQueryKeys = {
  all: ['reports'] as const,
  summary: (period: ReportPeriod, date?: string) => [
    ...reportQueryKeys.all,
    'summary',
    period,
    date ?? null,
  ] as const,
}

type ReportSummaryQueryOptions = Omit<
  UseQueryOptions<ReportSummaryResponse, Error>,
  'queryKey' | 'queryFn'
>

export function useReportSummaryQuery(
  period: ReportPeriod = 'month',
  date?: string,
  options?: ReportSummaryQueryOptions,
) {
  return useQuery({
    queryKey: reportQueryKeys.summary(period, date),
    queryFn: () => getReportSummary(period, date),
    ...options,
  })
}
