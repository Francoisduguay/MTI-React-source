import { Select, Table, Text } from '@/components/ui'
import type { UserSummary } from '@/lib/api/types'
import type { SpotDto } from '@/features/parking/api'

export interface SpotHolderTableProps {
  spots: SpotDto[]
  /** Personnes à qui une place peut être attribuée. */
  people: UserSummary[]
  /** Nouveau titulaire choisi (`null` = sans titulaire). */
  onHolderChange: (spot: SpotDto, holderId: string | null) => void
  /** Désactive les listes (envoi en cours). */
  disabled?: boolean
}

/** Places du parking avec leur titulaire, modifiable directement dans la liste (spécialisation de Table). */
export function SpotHolderTable({ spots, people, onHolderChange, disabled = false }: SpotHolderTableProps) {
  const options = people.map((p) => ({ value: p.id, label: p.displayName }))
  return (
    <Table
      compact
      rows={spots}
      rowKey={(s) => s.id}
      columns={[
        {
          key: 'spot',
          render: (s) => (
            <>
              <strong>{s.number}</strong>
              <Text as="div" tone="muted" size="small">{s.level}</Text>
            </>
          ),
        },
        {
          key: 'holder',
          render: (s) => (
            <Select
              aria-label={`Titulaire de ${s.number}`}
              value={s.holderId ?? ''}
              placeholder="Sans titulaire"
              options={options}
              disabled={disabled}
              onChange={(holderId) => onHolderChange(s, holderId || null)}
            />
          ),
        },
      ]}
    />
  )
}
