import { Button } from '@/components/ui'
import { formatDayShort } from '@/lib/dates'
import './DayTabs.scss'

export interface DayTabsProps {
  /** Jours proposés (AAAA-MM-JJ), dans l'ordre d'affichage. */
  days: string[]
  /** Jour sélectionné. */
  value: string
  onChange: (day: string) => void
}

/** Onglets de choix du jour (« lun. 14 déc. »…) ; le jour sélectionné est mis en évidence. */
export function DayTabs({ days, value, onChange }: DayTabsProps) {
  return (
    <div className="day-tabs" role="tablist" aria-label="Jour">
      {days.map((d) => (
        <Button key={d} role="tab" aria-selected={d === value} size="small" variant={d === value ? 'primary' : 'default'} onClick={() => onChange(d)}>
          {formatDayShort(d)}
        </Button>
      ))}
    </div>
  )
}
