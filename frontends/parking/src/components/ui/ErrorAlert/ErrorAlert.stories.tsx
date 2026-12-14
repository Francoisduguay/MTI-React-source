import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ErrorAlert } from './ErrorAlert'

const meta = {
  title: 'UI/ErrorAlert',
  component: ErrorAlert,
  args: { error: { message: 'Vous avez déjà une place ce jour-là' } },
} satisfies Meta<typeof ErrorAlert>

export default meta
type Story = StoryObj<typeof meta>

export const Message: Story = {}

/** 400 VALIDATION_ERROR : le détail par champ remplace le message générique. */
export const ValidationFields: Story = {
  args: { error: { message: 'Données invalides', fields: { number: 'doit respecter le format "[A-Za-z0-9-]{1,10}"', level: 'ne doit pas être vide' } } },
}

/** Échec d'un chargement : bouton « Réessayer ». */
export const WithRetry: Story = {
  args: { error: { message: 'Serveur injoignable : vérifiez votre connexion puis réessayez.' }, onRetry: fn() },
}

export const Nothing: Story = { args: { error: null } }
