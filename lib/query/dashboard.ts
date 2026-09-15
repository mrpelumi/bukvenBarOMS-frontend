'use client'

import {
  useQuery,
  type UseQueryOptions,
} from '@tanstack/react-query'
import type { DashboardPeriod, DashboardSummaryResponse } from '@/lib/api/dashboard'
import { getDashboardSummary } from '@/lib/services/dashboard'

export const dashboardQueryKeys = {
  all: ['dashboard'] as const,
  summary: (period: DashboardPeriod, date?: string) => [
    ...dashboardQueryKeys.all,
    'summary',
    period,
    date ?? null,
  ] as const,
}

type DashboardSummaryQueryOptions = Omit<
  UseQueryOptions<DashboardSummaryResponse, Error>,
  'queryKey' | 'queryFn'
>

export function useDashboardSummaryQuery(
  period: DashboardPeriod = 'today',
  date?: string,
  options?: DashboardSummaryQueryOptions,
) {
  return useQuery({
    queryKey: dashboardQueryKeys.summary(period, date),
    queryFn: () => getDashboardSummary(period, date),
    ...options,
  })
}
