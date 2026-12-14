import { useState } from 'react'
import { Page, PageHeader, SplitLayout } from '@/components/layout'
import { Alert, Card, ErrorAlert, Loader, Pagination, SearchForm, Stack, Text } from '@/components/ui'
import { useUser } from '@/features/auth/AuthProvider'
import { usersApi } from '@/features/users/api'
import { EMPTY_USER, UserForm, UserTable, type UserFormValues } from '@/features/users/components'
import type { UserDto } from '@/lib/api/types'
import { useAction } from '@/lib/hooks/useAction'
import { useAsync } from '@/lib/hooks/useAsync'

const PAGE_SIZE = 10

export default function UsersPage() {
  const me = useUser()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<UserDto | null>(null)
  // incrémenté après un enregistrement pour remettre le formulaire à zéro
  const [formVersion, setFormVersion] = useState(0)
  const users = useAsync(() => usersApi.list({ page, size: PAGE_SIZE, search }), [page, search])
  const action = useAction()

  function edit(user: UserDto | null) {
    setEditing(user)
    setFormVersion((v) => v + 1)
  }

  async function save({ email, displayName, role, enabled, password }: UserFormValues) {
    const ok = await action.run(
      () => (editing ? usersApi.update(editing.id, { email, displayName, role, enabled }) : usersApi.create({ email, password, displayName, role })),
      editing ? 'Utilisateur modifié.' : 'Utilisateur créé.',
    )
    if (ok) {
      edit(null)
      users.reload()
    }
  }

  async function remove(user: UserDto) {
    if (!window.confirm(`Supprimer définitivement le compte de ${user.displayName} ? Sa place attitrée sera libérée et ses réservations annulées.`)) return
    if (!(await action.run(() => usersApi.delete(user.id), 'Utilisateur supprimé.'))) return
    if (editing?.id === user.id) edit(null)
    // dernier élément de la page supprimé : on revient à la page précédente
    if (users.data?.content.length === 1 && page > 0) setPage(page - 1)
    else users.reload()
  }

  function onSearch(term: string) {
    setSearch(term)
    setPage(0)
  }

  const list = users.data?.content
  return (
    <Page>
      <PageHeader title="Utilisateurs">
        <SearchForm label="Rechercher un utilisateur" placeholder="Nom ou email" onSearch={onSearch} />
      </PageHeader>
      {action.success && <Alert tone="success">{action.success}</Alert>}
      {/* les erreurs par champ sont affichées dans le formulaire */}
      <ErrorAlert error={action.error?.fields ? null : action.error} />
      <ErrorAlert error={users.error} onRetry={users.reload} />
      <SplitLayout
        side={
          <Card as="aside">
            <UserForm
              key={`${editing?.id ?? 'new'}-${formVersion}`}
              mode={editing ? 'edit' : 'create'}
              initial={editing ? { ...EMPTY_USER, displayName: editing.displayName, email: editing.email, role: editing.role, enabled: editing.enabled } : EMPTY_USER}
              onSubmit={save}
              onCancel={editing ? () => edit(null) : undefined}
              pending={action.pending}
              fieldErrors={action.error?.fields}
            />
          </Card>
        }
      >
        <Stack>
          {users.loading && !list && <Loader />}
          {list?.length === 0 && <Text as="p" tone="muted">{search ? `Aucun utilisateur ne correspond à « ${search} ».` : 'Aucun utilisateur.'}</Text>}
          {list && list.length > 0 && (
            <Card>
              <UserTable users={list} currentUserId={me.id} onEdit={edit} onDelete={remove} disabled={action.pending} />
            </Card>
          )}
          <Pagination page={page} totalPages={users.data?.totalPages ?? 0} onChange={setPage} />
        </Stack>
      </SplitLayout>
    </Page>
  )
}
