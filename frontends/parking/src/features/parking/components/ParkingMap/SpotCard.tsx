import { Button, Text } from '@/components/ui'
import { cx } from '@/lib/cx'
import type { SpotDayDto, SpotState } from '@/features/parking/api'
import './SpotCard.scss'

const LABELS: Record<SpotState, string> = { HOLDER: 'Titulaire présent', RELEASED: 'Libérée', FREE: 'Libre', BOOKED: 'Réservée' }

export interface SpotCardProps {
  /** Situation de la place pour le jour affiché. */
  spot: SpotDayDto
  /** Si fourni et la place est libre (FREE ou RELEASED), affiche le bouton « Réserver ». */
  onBook?: () => void
  /** Désactive « Réserver » (envoi en cours). */
  disabled?: boolean
}

/**
 * Case d'une place sur le plan : numéro, niveau, état, occupant.
 * Couleur selon l'état : vert si libre, gris si occupée, bleu si c'est la place de l'utilisateur.
 * Élément de liste : à placer dans un ParkingMap.
 */
export function SpotCard({ spot, onBook, disabled = false }: SpotCardProps) {
  const free = spot.state === 'FREE' || spot.state === 'RELEASED'
  return (
    <li className={cx('spot', `spot--${spot.state.toLowerCase()}`, spot.mine && 'spot--mine')}>
      <span className="spot__number">{spot.number}</span>
      <Text size="small">{spot.level}</Text>
      <Text size="small">{LABELS[spot.state]}</Text>
      {spot.occupantName && <Text size="small" strong>{spot.occupantName}</Text>}
      {free && onBook && (
        <Button variant="primary" size="small" disabled={disabled} onClick={onBook}>
          Réserver
        </Button>
      )}
    </li>
  )
}
