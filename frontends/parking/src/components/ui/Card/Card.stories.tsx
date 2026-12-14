import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from './Card'

const meta = {
  title: 'UI/Card',
  component: Card,
  args: { children: 'Vous êtes titulaire de la place A-01 (Sous-sol -1).' },
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Titled: Story = {
  args: {
    children: (
      <>
        <h2>Places et titulaires</h2>
        <p>Contenu de la carte.</p>
      </>
    ),
  },
}
