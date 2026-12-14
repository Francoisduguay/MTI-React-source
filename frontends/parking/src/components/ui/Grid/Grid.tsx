import type { ReactNode } from 'react'
import './Grid.scss'

export interface GridProps {
  children: ReactNode
}

/** Deux colonnes de même largeur ; une seule colonne sur petit écran (≤ 720 px). */
export function Grid({ children }: GridProps) {
  return <div className="grid">{children}</div>
}
