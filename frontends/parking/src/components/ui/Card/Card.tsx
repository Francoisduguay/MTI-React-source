import type { ReactNode } from 'react'
import './Card.scss'

export interface CardProps {
  /** Élément HTML rendu : `aside` pour un panneau latéral (formulaire à côté d'une liste). */
  as?: 'div' | 'aside'
  children: ReactNode
}

/** Surface blanche bordée et ombrée qui regroupe un contenu. */
export function Card({ as: Tag = 'div', children }: CardProps) {
  return <Tag className="card">{children}</Tag>
}
