import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from '../Button/Button'
import { Alert } from './Alert'

const meta = {
  title: 'UI/Alert',
  component: Alert,
  args: { tone: 'info', children: 'Vous avez la place A-01 ce jour-là.' },
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

export const Info: Story = {}

export const Success: Story = { args: { tone: 'success', children: 'Place B-01 réservée.' } }

export const ErrorTone: Story = { name: 'Error', args: { tone: 'error', children: 'Email ou mot de passe incorrect' } }

/** Une action (bouton) à droite du message. */
export const WithAction: Story = {
  args: { action: <Button variant="ghost" size="small" onClick={fn()}>Annuler</Button> },
}
