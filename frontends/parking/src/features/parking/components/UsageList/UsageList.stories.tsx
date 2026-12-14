import type { Meta, StoryObj } from '@storybook/react-vite'
import { USAGE } from '../fixtures'
import { UsageList } from './UsageList'

const meta = {
  title: 'Parking/UsageList',
  component: UsageList,
  decorators: [(Story) => <div style={{ maxWidth: 480 }}><Story /></div>],
  args: { usage: USAGE },
} satisfies Meta<typeof UsageList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Empty: Story = { args: { usage: [] } }
