import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { Badge, Button } from '@/components/ui'
import './AppLayout.scss'

export interface NavItem {
  to: string
  label: string
  /** Lien actif seulement sur la route exacte (utile pour `/`). */
  end?: boolean
}

export interface AppLayoutProps {
  /** Nom de l'application, en haut à gauche. */
  brand: string
  /** Liens de navigation : la page courante est mise en évidence. */
  nav: NavItem[]
  /** Utilisateur connecté, affiché à droite. */
  userName: string
  /** Affiche le badge « admin » à côté du nom. */
  isAdmin?: boolean
  onLogout: () => void
  children: ReactNode
}

/** Gabarit des pages connectées : en-tête collant (marque, navigation, utilisateur) + contenu centré. */
export function AppLayout({ brand, nav, userName, isAdmin = false, onLogout, children }: AppLayoutProps) {
  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__brand">{brand}</div>
        <nav className="app-header__nav">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="app-header__user">
          <span className="app-header__name">{userName}</span>
          {isAdmin && <Badge tone="accent">admin</Badge>}
          <Button variant="ghost" size="small" onClick={onLogout}>
            Déconnexion
          </Button>
        </div>
      </header>
      <main className="app-main">{children}</main>
    </div>
  )
}
