import { Button, Text } from '@/components/ui'
import { cx } from '@/lib/cx'
import { formatDayLong } from '@/lib/dates'
import './ReleaseCalendar.scss'

export interface ReleaseCalendarProps {
  /** Jours ouvrés proposés (AAAA-MM-JJ). */
  days: string[]
  /** Jours déjà libérés : ils proposent « Reprendre ». */
  released: string[]
  /** Jours libérés déjà réservés par un collègue : ni case, ni « Reprendre ». */
  taken: string[]
  /** Jours cochés, pas encore libérés. */
  selected: string[]
  onSelectedChange: (days: string[]) => void
  onTakeBack: (day: string) => void
  /** Désactive les cases et les boutons (envoi en cours). */
  disabled?: boolean
}

/** Calendrier du titulaire : cocher les jours d'absence à libérer, reprendre un jour libéré tant que personne ne l'a réservé. */
export function ReleaseCalendar({ days, released, taken, selected, onSelectedChange, onTakeBack, disabled = false }: ReleaseCalendarProps) {
  function toggle(day: string, checked: boolean) {
    onSelectedChange(checked ? [...selected, day] : selected.filter((d) => d !== day))
  }

  return (
    <div className="release-calendar">
      {days.map((d) => {
        if (!released.includes(d)) {
          return (
            <label key={d} className="release-day">
              <input type="checkbox" checked={selected.includes(d)} disabled={disabled} onChange={(e) => toggle(d, e.target.checked)} />
              <span>{formatDayLong(d)}</span>
            </label>
          )
        }
        const isTaken = taken.includes(d)
        // pas un <label> : un clic sur la date ne doit pas déclencher « Reprendre »
        return (
          <div key={d} className={cx('release-day', 'release-day--released', isTaken && 'release-day--taken')}>
            <span>{formatDayLong(d)}</span>
            {isTaken ? (
              <Text size="small">réservée par un collègue</Text>
            ) : (
              <Button variant="ghost" size="small" disabled={disabled} onClick={() => onTakeBack(d)}>
                Reprendre
              </Button>
            )}
          </div>
        )
      })}
    </div>
  )
}
