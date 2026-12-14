import type { SpotDayDto } from '@/mocks/api'
import { SpotCard } from './SpotCard'
import './ParkingMap.scss'

export interface ParkingMapProps {
  /** Situation de chaque place pour le jour affiché. */
  spots: SpotDayDto[]
  /** Si fourni, les places libres proposent « Réserver » ; à omettre si l'utilisateur a déjà une place ce jour-là. */
  onBook?: (spot: SpotDayDto) => void
}

/** Plan du parking pour un jour : une case par place, autant de colonnes que la largeur le permet. */
export function ParkingMap({ spots, onBook }: ParkingMapProps) {
  return (
    <ul className="parking-map">
      {spots.map((s) => (
        <SpotCard key={s.spotId} spot={s} onBook={onBook && (() => onBook(s))} />
      ))}
    </ul>
  )
}
