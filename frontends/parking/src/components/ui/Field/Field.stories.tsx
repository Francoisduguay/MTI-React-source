import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Select } from '../Select/Select'
import { Field } from './Field'

const meta = {
  title: 'UI/Field',
  component: Field,
  decorators: [(Story) => <div style={{ maxWidth: 360 }}><Story /></div>],
  args: { label: 'Email', children: <input type="email" placeholder="alice@example.com" /> },
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

export const TextInput: Story = {}

export const Password: Story = { args: { label: 'Mot de passe', children: <input type="password" defaultValue="secret" /> } }

export const WithHint: Story = { args: { label: 'Mot de passe', hint: '8 à 100 caractères', children: <input type="password" /> } }

/** Erreur de validation renvoyée par l'API (remplace l'aide). */
export const WithError: Story = {
  args: { label: 'Email', hint: 'Adresse professionnelle', error: 'doit être une adresse e-mail valide', children: <input type="email" defaultValue="alice@" /> },
}

/** Une liste déroulante prend le même habillage qu'un champ texte. */
export const WithSelect: Story = {
  args: {
    label: 'Rôle',
    children: <Select value="USER" onChange={fn()} options={[{ value: 'USER', label: 'Utilisateur' }, { value: 'ADMIN', label: 'Administrateur' }]} />,
  },
}
