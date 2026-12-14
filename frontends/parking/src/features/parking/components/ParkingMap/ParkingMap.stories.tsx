import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { DAY_SPOTS, DAY_SPOTS_MINE } from '../fixtures'
import { ParkingMap } from './ParkingMap'

const meta = {
  title: 'Parking/ParkingMap',
  component: ParkingMap,
  args: { spots: DAY_SPOTS, onBook: fn() },
} satisfies Meta<typeof ParkingMap>

export default meta
type Story = StoryObj<typeof meta>

export const Bookable: Story = {}

/** L'utilisateur a déjà sa place (A-01) : plus de bouton « Réserver ». */
export const AlreadyBooked: Story = { args: { spots: DAY_SPOTS_MINE, onBook: undefined } }

export const Empty: Story = { args: { spots: [] } }
