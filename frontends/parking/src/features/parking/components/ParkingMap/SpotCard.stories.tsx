import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { DAY_SPOTS, DAY_SPOTS_MINE } from '../fixtures'
import { SpotCard } from './SpotCard'

const meta = {
  title: 'Parking/SpotCard',
  component: SpotCard,
  // élément de liste : rendu dans une liste de la largeur d'une case du plan
  decorators: [(Story) => <ul style={{ listStyle: 'none', padding: 0, width: 160 }}><Story /></ul>],
  args: { spot: DAY_SPOTS[3], onBook: fn() },
} satisfies Meta<typeof SpotCard>

export default meta
type Story = StoryObj<typeof meta>

export const Free: Story = {}

/** Libérée par son titulaire : réservable. */
export const Released: Story = { args: { spot: DAY_SPOTS[2] } }

export const HolderPresent: Story = { args: { spot: DAY_SPOTS[1] } }

export const BookedByColleague: Story = { args: { spot: DAY_SPOTS[0] } }

/** Réservée par l'utilisateur connecté. */
export const Mine: Story = { args: { spot: DAY_SPOTS_MINE[0] } }

/** Sans onBook (l'utilisateur a déjà une place ce jour-là) : pas de bouton. */
export const NotBookable: Story = { args: { onBook: undefined } }
