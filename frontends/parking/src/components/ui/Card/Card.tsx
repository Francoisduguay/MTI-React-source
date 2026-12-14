import type { ReactNode } from 'react'
import './Card.scss'

export interface CardProps {
  children: ReactNode
}

/** Surface blanche bordée et ombrée qui regroupe un contenu. */
export function Card({ children }: CardProps) {
  return <div className="card">{children}</div>
}
