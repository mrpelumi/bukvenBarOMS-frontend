import type { LucideIcon } from 'lucide-react'
import type { StatTone } from '@/lib/types'

type Props = {
  title: string
  value: string
  detail: string
  tone: StatTone
  icon: LucideIcon
  trend?: 'up' | 'down'
}

export function StatCard({ title, value, detail, tone, icon: Icon, trend }: Props) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <div className={`stat-icon ${tone}`}>
          <Icon />
        </div>
      </div>
      <strong>{value}</strong>
      <div className={`stat-detail ${trend === 'down' ? 'down' : ''}`}>{detail}</div>
    </div>
  )
}
