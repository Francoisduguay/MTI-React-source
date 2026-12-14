import type { ReactNode } from 'react'
import './Page.scss'

export interface PageProps {
  /** Contenu centré sur 720 px de large (pages de lecture et de saisie). */
  narrow?: boolean
  children: ReactNode
}

/** Racine d'une page ; les sections gèrent elles-mêmes leurs marges (pas d'espacement imposé). */
export function Page({ narrow = false, children }: PageProps) {
  return <div className={narrow ? 'page--narrow' : undefined}>{children}</div>
}
