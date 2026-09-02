import type { LucideIcon } from 'lucide-react'

type Props = {
  title: string
  icon?: LucideIcon
  count?: number
  countLabel?: string
  selectChip?: React.ReactNode
  actions?: React.ReactNode
  children: React.ReactNode
}

export function Panel({ title, icon: Icon, count, countLabel, selectChip, actions, children }: Props) {
  return (
    <section className="panel">
      <div className="panel-title">
        <h2>
          {Icon && <Icon />}
          {title}
        </h2>
        {count !== undefined && <span className="count">{count}</span>}
        {countLabel && <span className="count-label">{countLabel}</span>}
        {selectChip}
        {actions}
      </div>
      {children}
    </section>
  )
}
