import type { ReactNode } from 'react'
import './EmptyState.scss'

export interface EmptyStateProps {
  /** Message expliquant pourquoi il n'y a rien à afficher. */
  children: ReactNode
}

/** Encadré pointillé centré, affiché à la place d'un contenu vide (jour non ouvré, liste vide…). */
export function EmptyState({ children }: EmptyStateProps) {
  return <div className="empty">{children}</div>
}
