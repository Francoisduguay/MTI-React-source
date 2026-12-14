import type { Meta, StoryObj } from '@storybook/react-vite'
import { Text } from './Text'

const meta = {
  title: 'UI/Text',
  component: Text,
  args: { children: 'Sous-sol -1' },
} satisfies Meta<typeof Text>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Muted: Story = { args: { as: 'p', tone: 'muted', children: "Vous n'avez pas de place attitrée." } }

export const Small: Story = { args: { size: 'small' } }

export const SmallStrong: Story = { args: { size: 'small', strong: true, children: 'Alice Martin' } }

export const MutedSmallBlock: Story = { args: { as: 'div', tone: 'muted', size: 'small', children: 'titulaire de la place A-01' } }
