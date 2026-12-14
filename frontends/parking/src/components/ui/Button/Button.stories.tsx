import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from './Button'

const meta = {
  title: 'UI/Button',
  component: Button,
  args: { children: 'Ajouter', onClick: fn() },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Primary: Story = { args: { variant: 'primary', children: 'Se connecter' } }

export const Danger: Story = { args: { variant: 'danger', children: 'Supprimer' } }

export const Ghost: Story = { args: { variant: 'ghost', children: 'Déconnexion' } }

export const Small: Story = { args: { size: 'small', variant: 'primary', children: 'Réserver' } }

export const Disabled: Story = { args: { variant: 'primary', disabled: true, children: 'Libérer 0 jour(s)' } }
