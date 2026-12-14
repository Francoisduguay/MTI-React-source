import type { Meta, StoryObj } from '@storybook/react-vite'
import { Text } from '@/components/ui'
import { Section } from './Section'

const meta = {
  title: 'Layout/Section',
  component: Section,
  args: { title: 'Mes réservations', children: <Text as="p" tone="muted">Aucune.</Text> },
} satisfies Meta<typeof Section>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
