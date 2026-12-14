import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Card } from '@/components/ui'
import type { UserDto } from '@/lib/api/types'
import { UserTable } from './UserTable'

const user = (id: string, displayName: string, email: string, rest: Partial<UserDto> = {}): UserDto => ({
  id, displayName, email, role: 'USER', enabled: true, createdAt: '2026-12-01T09:00:00Z', updatedAt: '2026-12-01T09:00:00Z', ...rest,
})

const USERS = [
  user('u-admin', 'Administrateur', 'admin@example.com', { role: 'ADMIN' }),
  user('u-alice', 'Alice Martin', 'alice@example.com'),
  user('u-bob', 'Bob Durand', 'bob@example.com', { enabled: false }),
]

const meta = {
  title: 'Users/UserTable',
  component: UserTable,
  decorators: [(Story) => <Card><Story /></Card>],
  args: { users: USERS, currentUserId: 'u-admin', onEdit: fn(), onDelete: fn() },
} satisfies Meta<typeof UserTable>

export default meta
type Story = StoryObj<typeof meta>

/** Badges admin / désactivé ; l'admin connecté ne peut pas supprimer son propre compte. */
export const Default: Story = {}

export const Disabled: Story = { args: { disabled: true } }
