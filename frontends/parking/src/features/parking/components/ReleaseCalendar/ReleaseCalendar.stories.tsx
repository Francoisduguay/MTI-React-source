import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { WEEK } from '../fixtures'
import { ReleaseCalendar } from './ReleaseCalendar'

const DAYS = WEEK.slice(1)

const meta = {
  title: 'Parking/ReleaseCalendar',
  component: ReleaseCalendar,
  args: { days: DAYS, released: [DAYS[0], DAYS[1]], taken: [DAYS[0]], selected: [], onSelectedChange: fn(), onTakeBack: fn() },
} satisfies Meta<typeof ReleaseCalendar>

export default meta
type Story = StoryObj<typeof meta>

/** Un jour libéré et réservé par un collègue, un jour libéré encore libre, les autres à cocher. */
export const Default: Story = {}

export const NothingReleased: Story = { args: { released: [], taken: [] } }

export const WithSelection: Story = { args: { selected: [DAYS[2], DAYS[4]] } }

export const Disabled: Story = { args: { selected: [DAYS[2]], disabled: true } }

/** Cases réellement cochables (état local de la story). */
export const Interactive: Story = {
  render: function Render(args) {
    const [selected, setSelected] = useState<string[]>([])
    return <ReleaseCalendar {...args} selected={selected} onSelectedChange={setSelected} />
  },
}
