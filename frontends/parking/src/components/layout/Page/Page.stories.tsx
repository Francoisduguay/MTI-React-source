import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '@/components/ui'
import { Page } from './Page'

const meta = {
  title: 'Layout/Page',
  component: Page,
  args: {
    children: (
      <>
        <h1>Ma place</h1>
        <Card>Vous êtes titulaire de la place A-01.</Card>
      </>
    ),
  },
} satisfies Meta<typeof Page>

export default meta
type Story = StoryObj<typeof meta>

export const FullWidth: Story = {}

export const Narrow: Story = { args: { narrow: true } }
