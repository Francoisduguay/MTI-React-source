import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import './Table.scss'

export interface TableColumn<T> {
  /** Identifiant unique de la colonne. */
  key: string
  /** En-tête de colonne ; si aucune colonne n'en a, le tableau n'a pas de ligne d'en-tête. */
  header?: ReactNode
  /** Contenu de la cellule pour une ligne. */
  render: (row: T) => ReactNode
}

export interface TableProps<T> {
  columns: TableColumn<T>[]
  rows: T[]
  /** Clé unique d'une ligne (identifiant de l'élément). */
  rowKey: (row: T) => string
  /** Cellules resserrées et texte plus petit (tableaux dans une carte). */
  compact?: boolean
}

/** Tableau de données décrit par ses colonnes, typé sur la ligne affichée. */
export function Table<T>({ columns, rows, rowKey, compact = false }: TableProps<T>) {
  const hasHeader = columns.some((c) => c.header !== undefined)
  return (
    <table className={cx('table', compact && 'table--compact')}>
      {hasHeader && (
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key}>{c.header}</th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {rows.map((row) => (
          <tr key={rowKey(row)}>
            {columns.map((c) => (
              <td key={c.key}>{c.render(row)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
