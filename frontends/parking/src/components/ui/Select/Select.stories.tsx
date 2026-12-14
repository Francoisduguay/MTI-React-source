import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Select } from './Select'

const people = [
  { value: 'u-alice', label: 'Alice Martin' },
  { value: 'u-hugo', label: 'Hugo Titulaire' },
]

const meta = {
  title: 'UI/Select',
  component: Select,
  args: { value: 'u-hugo', options: people, onChange: fn(), 'aria-label': 'Titulaire de A-01' },
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Option vide en tête : « aucune valeur » est un choix possible. */
export const WithPlaceholder: Story = { args: { value: '', placeholder: 'Sans titulaire' } }

export const Disabled: Story = { args: { disabled: true } }
