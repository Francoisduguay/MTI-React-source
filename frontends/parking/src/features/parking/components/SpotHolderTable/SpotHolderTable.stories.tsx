import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Card } from '@/components/ui'
import { PEOPLE, SPOTS } from '../fixtures'
import { SpotHolderTable } from './SpotHolderTable'

const meta = {
  title: 'Parking/SpotHolderTable',
  component: SpotHolderTable,
  decorators: [(Story) => <div style={{ maxWidth: 520 }}><Card><Story /></Card></div>],
  args: { spots: SPOTS, people: PEOPLE, onHolderChange: fn() },
} satisfies Meta<typeof SpotHolderTable>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Disabled: Story = { args: { disabled: true } }
