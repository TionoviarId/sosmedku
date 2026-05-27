'use client'

import { Bell } from 'lucide-react'
import { usePathname } from 'next/navigation'

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/dashboard/calendar': 'Kalender Jadwal',
  '/dashboard/create': 'Buat Postingan',
  '/dashboard/analytics': 'Analytics',
  '/dashboard/settings': 'Pengaturan',
}

export default function TopBar({ user }: { user: any }) {
  const pathname = usePathname()
  const title = pageTitles[pathname] ?? 'SosmedKu'

  return (
    <header className="h-16 border-b bg-card flex items-center justify-between px-6 flex-shrink-0">
      <h1 className="font-display font-bold text-lg">{title}</h1>
      <div className="flex items-center gap-3">
        <button className="relative w-9 h-9 rounded-xl border bg-muted/30 hover:bg-muted flex items-center justify-center transition-colors">
          <Bell className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
    </header>
  )
}
