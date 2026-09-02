'use client'

import Link from 'next/link'

type Props = {
  children: React.ReactNode
  variant?: 'primary' | 'secondary'
  onClick?: () => void
  href?: string
}

export function ActionButton({ children, variant = 'primary', onClick, href }: Props) {
  if (href) {
    return (
      <Link className={`action-button ${variant}`} href={href}>
        {children}
      </Link>
    )
  }
  return (
    <button className={`action-button ${variant}`} onClick={onClick}>
      {children}
    </button>
  )
}
