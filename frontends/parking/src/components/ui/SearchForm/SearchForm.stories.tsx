import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { SearchForm } from './SearchForm'

const meta = {
  title: 'UI/SearchForm',
  component: SearchForm,
  args: { label: 'Rechercher un utilisateur', placeholder: 'Nom ou email', onSearch: fn() },
} satisfies Meta<typeof SearchForm>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}

export const WithTerm: Story = { args: { defaultValue: 'alice' } }
