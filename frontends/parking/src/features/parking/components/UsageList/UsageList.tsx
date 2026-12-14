import { ProgressBar, Stack } from '@/components/ui'
import type { UsageDto } from '@/features/parking/api'
import './UsageList.scss'

export interface UsageListProps {
  /** Utilisation de chaque place sur le mois. */
  usage: UsageDto[]
}

/** Taux d'utilisation des places sur un mois : numéro, barre, pourcentage et jours occupés / jours ouvrés. */
export function UsageList({ usage }: UsageListProps) {
  return (
    <Stack gap="small">
      {usage.map((u) => (
        <div key={u.spotId} className="usage-row">
          <strong>{u.number}</strong>
          <ProgressBar value={u.rate} max={100} label={`Utilisation de ${u.number}`} />
          <span className="usage-row__value">
            {u.rate} % ({u.usedDays}/{u.workingDays} j)
          </span>
        </div>
      ))}
    </Stack>
  )
}
