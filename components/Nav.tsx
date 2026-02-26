'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface NavLink {
  href: string
  label: string
}

const links: NavLink[] = [
  { href: '/',         label: 'TODAY'    },
  { href: '/calendar', label: 'CALENDAR' },
  { href: '/edit',     label: 'EDIT'     },
]

export default function Nav() {
  const path = usePathname()

  return (
    <nav
      style={{
        display: 'flex',
        gap: '2px',
        padding: '16px 24px 0',
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        letterSpacing: '0.12em',
      }}
    >
      {links.map(({ href, label }) => {
        const active = path === href
        return (
          <Link
            key={href}
            href={href}
            style={{
              padding: '6px 14px',
              background: active ? 'var(--accent)' : 'transparent',
              color: active ? '#ffffff' : 'var(--muted)',
              borderRadius: '4px',
              textDecoration: 'none',
              fontWeight: active ? 500 : 400,
              transition: 'all 0.15s',
            }}
          >
            {label}
          </Link>
        )
      })}
    </nav>
  )
}