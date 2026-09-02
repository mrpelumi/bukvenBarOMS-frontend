type Props = {
  children: React.ReactNode
}

export function TableSearch({ children }: Props) {
  return (
    <label className="table-search">
      {children}
    </label>
  )
}
