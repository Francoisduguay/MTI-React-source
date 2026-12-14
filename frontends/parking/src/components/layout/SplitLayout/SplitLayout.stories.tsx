import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '@/components/ui'
import { SplitLayout } from './SplitLayout'

const meta = {
  title: 'Layout/SplitLayout',
  component: SplitLayout,
  args: { children: <Card>Liste des utilisateurs</Card>, side: <Card as="aside">Formulaire</Card> },
} satisfies Meta<typeof SplitLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
