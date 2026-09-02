type Props = {
  children: string
}

export function StatusBadge({ children }: Props) {
  return (
    <span className={`status ${children.toLowerCase().replaceAll(' ', '-')}`}>
      {children}
    </span>
  )
}
