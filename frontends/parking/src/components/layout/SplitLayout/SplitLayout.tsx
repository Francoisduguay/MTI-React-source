import type { ReactNode } from 'react'
import './SplitLayout.scss'

export interface SplitLayoutProps {
  /** Contenu principal (colonne large). */
  children: ReactNode
  /** Panneau latéral de 300 px (formulaire, détail) ; passe sous le contenu en dessous de 900 px. */
  side: ReactNode
}

/** Deux colonnes : contenu principal + panneau latéral. */
export function SplitLayout({ children, side }: SplitLayoutProps) {
  return (
    <div className="split-layout">
      {children}
      {side}
    </div>
  )
}
