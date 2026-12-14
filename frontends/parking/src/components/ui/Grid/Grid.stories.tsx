import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../Card/Card'
import { Grid } from './Grid'

const meta = {
  title: 'UI/Grid',
  component: Grid,
  args: {
    children: (
      <>
        <Card>Places et titulaires</Card>
        <Card>Utilisation</Card>
      </>
    ),
  },
} satisfies Meta<typeof Grid>

export default meta
type Story = StoryObj<typeof meta>

export const TwoColumns: Story = {}

/** Sous 720 px, les colonnes s'empilent. */
export const Narrow: Story = { globals: { viewport: { value: 'mobile1' } } }
