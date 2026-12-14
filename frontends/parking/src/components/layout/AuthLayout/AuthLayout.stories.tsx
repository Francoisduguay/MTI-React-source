import type { Meta, StoryObj } from '@storybook/react-vite'
import { Alert, Button, Field } from '@/components/ui'
import { AuthLayout } from './AuthLayout'

const form = (
  <>
    <Field label="Email">
      <input type="email" />
    </Field>
    <Field label="Mot de passe">
      <input type="password" />
    </Field>
    <Button variant="primary">Se connecter</Button>
  </>
)

const meta = {
  title: 'Layout/AuthLayout',
  component: AuthLayout,
  parameters: { layout: 'fullscreen' },
  args: { title: "Parking d'entreprise", subtitle: 'Partage des places de parking attribuées', children: form },
} satisfies Meta<typeof AuthLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Login: Story = {}

export const WithError: Story = {
  args: {
    children: (
      <>
        <Alert tone="error">Email ou mot de passe incorrect</Alert>
        {form}
      </>
    ),
  },
}
