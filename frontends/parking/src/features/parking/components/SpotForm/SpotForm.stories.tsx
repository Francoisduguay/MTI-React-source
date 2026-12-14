import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { SpotForm } from './SpotForm'

const meta = {
  title: 'Parking/SpotForm',
  component: SpotForm,
  args: { onSubmit: fn(async () => true) },
} satisfies Meta<typeof SpotForm>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Pending: Story = { args: { pending: true } }
