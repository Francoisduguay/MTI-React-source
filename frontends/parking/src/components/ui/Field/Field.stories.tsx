import type { Meta, StoryObj } from '@storybook/react-vite'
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
