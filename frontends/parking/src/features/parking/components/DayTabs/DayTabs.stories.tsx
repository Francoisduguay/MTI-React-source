import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { WEEK } from '../fixtures'
import { DayTabs } from './DayTabs'

const meta = {
  title: 'Parking/DayTabs',
  component: DayTabs,
  args: { days: WEEK, value: WEEK[1], onChange: fn() },
} satisfies Meta<typeof DayTabs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Aujourd'hui (samedi) sélectionné. */
export const FirstSelected: Story = { args: { value: WEEK[0] } }
