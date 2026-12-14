import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../Card/Card'
import { List } from './List'

const days = ['lundi 14 décembre', 'mardi 15 décembre', 'jeudi 17 décembre']

const meta = {
  title: 'UI/List',
  component: List<string>,
  args: { items: days, getKey: (d: string) => d, renderItem: (d: string) => <Card>{d}</Card> },
} satisfies Meta<typeof List<string>>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Empty: Story = { args: { items: [] } }
