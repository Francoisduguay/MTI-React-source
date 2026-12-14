import type { ReactNode } from 'react'
import './PageHeader.scss'

export interface PageHeaderProps {
  /** Titre de la page (unique `<h1>` de l'écran). */
  title: string
  /** Information résumée sous le titre (« 3 place(s) libre(s) »). */
  subtitle?: string
  /** Actions ou filtres affichés à droite du titre (recherche…). */
  children?: ReactNode
}

/** En-tête de page : titre et résumé à gauche, actions à droite, suivi d'un espacement avant le contenu. */
export function PageHeader({ title, subtitle, children }: PageHeaderProps) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}
