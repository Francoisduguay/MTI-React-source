import { Badge, Button, Row, Table } from '@/components/ui'
import type { UserDto } from '@/lib/api/types'

export interface UserTableProps {
  users: UserDto[]
  /** Utilisateur connecté : il ne peut pas supprimer son propre compte. */
  currentUserId?: string
  onEdit: (user: UserDto) => void
  onDelete: (user: UserDto) => void
  /** Désactive les actions (requête en cours). */
  disabled?: boolean
}

/** Tableau des comptes : nom et statuts (admin, désactivé), email, actions (spécialisation de Table). */
export function UserTable({ users, currentUserId, onEdit, onDelete, disabled = false }: UserTableProps) {
  return (
    <Table
      rows={users}
      rowKey={(u) => u.id}
      columns={[
        {
          key: 'name',
          header: 'Nom',
          render: (u) => (
            <>
              {u.displayName}{' '}
              {u.role === 'ADMIN' && <Badge tone="accent">admin</Badge>}
              {!u.enabled && <Badge tone="danger">désactivé</Badge>}
            </>
          ),
        },
        { key: 'email', header: 'Email', render: (u) => u.email },
        {
          key: 'actions',
          render: (u) => (
            <Row>
              <Button variant="ghost" size="small" disabled={disabled} onClick={() => onEdit(u)} aria-label={`Modifier ${u.displayName}`}>
                Modifier
              </Button>
              <Button variant="danger" size="small" disabled={disabled || u.id === currentUserId} onClick={() => onDelete(u)} aria-label={`Supprimer ${u.displayName}`}>
                Supprimer
              </Button>
            </Row>
          ),
        },
      ]}
    />
  )
}
