import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { Badge, Button } from '@/components/ui'
import { useAuth } from '@/features/auth/AuthProvider'

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  if (!user) return <>{children}</>
  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__brand">Parking d'entreprise</div>
        <nav className="app-header__nav">
          <NavLink to="/" end>Places du jour</NavLink>
          <NavLink to="/me">Ma place</NavLink>
          {user.role === 'ADMIN' && <NavLink to="/admin">Administration</NavLink>}
        </nav>
        <div className="app-header__user">
          <span className="app-header__name">{user.displayName}</span>
          {user.role === 'ADMIN' && <Badge tone="accent">admin</Badge>}
          <Button variant="ghost" size="small" onClick={logout}>Déconnexion</Button>
        </div>
      </header>
      <main className="app-main">{children}</main>
    </div>
  )
}