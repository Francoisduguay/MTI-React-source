import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '../Badge/Badge'
import { Text } from '../Text/Text'
import { Table, type TableColumn } from './Table'

interface Spot {
  id: string
  number: string
  level: string
  holder: string | null
}

const spots: Spot[] = [
  { id: '1', number: 'A-01', level: 'Sous-sol -1', holder: 'Hugo Titulaire' },
  { id: '2', number: 'A-02', level: 'Sous-sol -1', holder: 'Inès Titulaire' },
  { id: '3', number: 'B-01', level: 'Sous-sol -2', holder: null },
]

const columns: TableColumn<Spot>[] = [
  { key: 'number', header: 'Place', render: (s) => <strong>{s.number}</strong> },
  { key: 'level', header: 'Niveau', render: (s) => s.level },
  { key: 'holder', header: 'Titulaire', render: (s) => s.holder ?? <Badge>libre</Badge> },
]

// Story générique : Table<T> est typée sur la ligne, Storybook ne peut pas inférer T.
const meta = {
  title: 'UI/Table',
  component: Table<Spot>,
  args: { columns, rows: spots, rowKey: (s: Spot) => s.id },
} satisfies Meta<typeof Table<Spot>>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Compact: Story = { args: { compact: true } }

/** Sans en-têtes : pas de ligne d'en-tête (liste des places de l'administration). */
export const WithoutHeader: Story = {
  args: {
    compact: true,
    columns: [
      { key: 'spot', render: (s) => <><strong>{s.number}</strong><Text as="div" tone="muted" size="small">{s.level}</Text></> },
      { key: 'holder', render: (s) => s.holder ?? 'Sans titulaire' },
    ],
  },
}

export const Empty: Story = { args: { rows: [] } }
