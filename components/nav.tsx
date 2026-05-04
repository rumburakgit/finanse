'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, BookOpen, TrendingUp } from 'lucide-react'

const links = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/ledger', label: 'Ledger', icon: BookOpen },
  { href: '/portfolio', label: 'Portfolio', icon: TrendingUp },
]

export function Nav() {
  const pathname = usePathname()
  return (
    <aside className="w-52 border-r bg-muted/30 flex flex-col gap-1 p-4 shrink-0">
      <p className="text-sm font-semibold text-muted-foreground mb-4 px-2">Finance Tracker</p>
      {links.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent ${
            pathname === href ? 'bg-accent font-medium' : 'text-muted-foreground'
          }`}
        >
          <Icon className="h-4 w-4" />
          {label}
        </Link>
      ))}
    </aside>
  )
}
