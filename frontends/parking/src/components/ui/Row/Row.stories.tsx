import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button/Button'
import { Row } from './Row'

const meta = {
  title: 'UI/Row',
  component: Row,
  args: {
    children: (
      <>
        <h2>Utilisation</h2>
        <Button size="small">Action</Button>
      </>
    ),
  },
} satisfies Meta<typeof Row>

export default meta
type Story = StoryObj<typeof meta>

export const Start: Story = {}

export const Between: Story = { args: { justify: 'between' } }
