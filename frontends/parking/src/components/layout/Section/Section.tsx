import type { ReactNode } from 'react'
import './Section.scss'

export interface SectionProps {
  /** Titre de la section (`<h2>`). */
  title: string
  children: ReactNode
}

/** Section secondaire d'une page : titre et contenu, séparés du bloc précédent par une large marge. */
export function Section({ title, children }: SectionProps) {
  return (
    <section className="section">
      <h2>{title}</h2>
      {children}
    </section>
  )
}
