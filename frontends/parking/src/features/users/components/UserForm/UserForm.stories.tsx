import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Card } from '@/components/ui'
import { EMPTY_USER, UserForm } from './UserForm'

const meta = {
  title: 'Users/UserForm',
  component: UserForm,
  decorators: [(Story) => <div style={{ maxWidth: 300 }}><Card as="aside"><Story /></Card></div>],
  args: { mode: 'create', initial: EMPTY_USER, onSubmit: fn() },
} satisfies Meta<typeof UserForm>

export default meta
type Story = StoryObj<typeof meta>

export const Create: Story = {}

export const Edit: Story = {
  args: { mode: 'edit', initial: { ...EMPTY_USER, displayName: 'Hugo Titulaire', email: 'hugo@example.com' }, onCancel: fn() },
}

/** Erreurs de validation renvoyées par l'API, affichées sous chaque champ. */
export const WithFieldErrors: Story = {
  args: {
    initial: { ...EMPTY_USER, displayName: 'Léa', email: 'lea@', password: 'court' },
    fieldErrors: { email: 'doit être une adresse e-mail valide', password: 'la taille doit être comprise entre 8 et 100' },
  },
}

export const Pending: Story = { args: { pending: true } }
