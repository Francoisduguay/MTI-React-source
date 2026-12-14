import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router'
import { fn } from 'storybook/test'
import { AppLayout } from './AppLayout'

const nav = [
  { to: '/', label: 'Places du jour', end: true },
  { to: '/me', label: 'Ma place' },
]

const meta = {
  title: 'Layout/AppLayout',
  component: AppLayout,
  parameters: { layout: 'fullscreen' },
  // NavLink a besoin d'un routeur : la route initiale décide du lien actif.
  decorators: [(Story) => <MemoryRouter initialEntries={['/']}><Story /></MemoryRouter>],
  args: { brand: "Parking d'entreprise", nav, userName: 'Alice Martin', onLogout: fn(), children: <h1>Places du jour</h1> },
} satisfies Meta<typeof AppLayout>

export default meta
type Story = StoryObj<typeof meta>

export const User: Story = {}

export const Admin: Story = {
  args: { userName: 'Admin Démo', isAdmin: true, nav: [...nav, { to: '/admin', label: 'Administration' }, { to: '/users', label: 'Utilisateurs' }] },
}
