import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { SearchForm } from '@/components/ui'
import { PageHeader } from './PageHeader'

const meta = {
  title: 'Layout/PageHeader',
  component: PageHeader,
  args: { title: 'Places du jour' },
} satisfies Meta<typeof PageHeader>

export default meta
type Story = StoryObj<typeof meta>

export const TitleOnly: Story = {}

export const WithSubtitle: Story = { args: { subtitle: '3 place(s) libre(s)' } }

/** Filtre à droite du titre (page Utilisateurs). */
export const WithAction: Story = {
  args: { title: 'Utilisateurs', children: <SearchForm label="Rechercher un utilisateur" placeholder="Nom ou email" onSearch={fn()} /> },
}
