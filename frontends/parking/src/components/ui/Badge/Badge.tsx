import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import './Badge.scss'

export interface BadgeProps {
  /** Couleur sémantique de l'étiquette. */
  tone?: 'neutral' | 'accent' | 'danger'
  children: ReactNode
}

/** Petite étiquette arrondie placée à côté d'un texte (rôle, statut…). */
export function Badge({ tone = 'neutral', children }: BadgeProps) {
  return <span className={cx('badge', tone !== 'neutral' && `badge--${tone}`)}>{children}</span>
}
