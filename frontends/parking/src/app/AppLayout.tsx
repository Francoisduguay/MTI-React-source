import type { ReactNode } from 'react'
import { AppLayout as Layout, type NavItem } from '@/components/layout'
import { useAuth } from '@/features/auth/AuthProvider'

const NAV: NavItem[] = [
  { to: '/', label: 'Places du jour', end: true },
  { to: '/me', label: 'Ma place' },
]

const ADMIN_NAV: NavItem[] = [
  { to: '/admin', label: 'Administration' },
  { to: '/users', label: 'Utilisateurs' },
]

/** Branche le gabarit AppLayout sur la session : navigation selon le rôle, nom, déconnexion. */
export function AppLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  if (!user) return <>{children}</>
  const isAdmin = user.role === 'ADMIN'
  return (
    <Layout brand="Parking d'entreprise" nav={isAdmin ? [...NAV, ...ADMIN_NAV] : NAV} userName={user.displayName} isAdmin={isAdmin} onLogout={logout}>
      {children}
    </Layout>
  )
}
