import { useState } from 'react'
import { Page } from '@/components/layout'
import { Alert, Card, ErrorAlert, Grid, Loader, Row, Stack, Text } from '@/components/ui'
import { parkingApi } from '@/features/parking/api'
import { SpotForm, SpotHolderTable, UsageList } from '@/features/parking/components'
import { currentMonth } from '@/lib/dates'
import { useAction } from '@/lib/hooks/useAction'
import { useAsync } from '@/lib/hooks/useAsync'

export default function ParkingAdminPage() {
  const [month, setMonth] = useState(currentMonth)
  const spots = useAsync(() => parkingApi.spots(), [])
  const people = useAsync(() => parkingApi.candidates(), [])
  // champ mois vidé : rien à charger
  const usage = useAsync(() => (month ? parkingApi.usage(month) : null), [month])
  const action = useAction()

  async function act(request: () => Promise<unknown>, done: string) {
    const ok = await action.run(request, done)
    if (ok) {
      spots.reload()
      usage.reload()
    }
    return ok
  }

  const loadError = spots.error ?? people.error ?? usage.error
  const retry = spots.error ? spots.reload : people.error ? people.reload : usage.reload

  return (
    <Page>
      <h1>Administration du parking</h1>
      {action.success && <Alert tone="success">{action.success}</Alert>}
      <ErrorAlert error={action.error} />
      <ErrorAlert error={loadError} onRetry={retry} />
      <Grid>
        <Card>
          <h2>Places et titulaires</h2>
          {!spots.data ? (
            spots.loading && <Loader />
          ) : spots.data.length === 0 ? (
            <Text as="p" tone="muted">Aucune place : ajoutez la première ci-dessous.</Text>
          ) : (
            <SpotHolderTable
              spots={spots.data}
              people={people.data ?? []}
              disabled={action.pending}
              onHolderChange={(s, holderId) => act(() => parkingApi.setHolder(s.id, holderId), `Titulaire de ${s.number} mis à jour.`)}
            />
          )}
          <SpotForm pending={action.pending} onSubmit={(number, level) => act(() => parkingApi.createSpot(number, level), `Place ${number.toUpperCase()} ajoutée.`)} />
        </Card>
        <Card>
          <Stack gap="small">
            <Row justify="between">
              <h2>Utilisation</h2>
              <input type="month" aria-label="Mois" value={month} onChange={(e) => setMonth(e.target.value)} />
            </Row>
            {usage.loading && !usage.data ? <Loader /> : <UsageList usage={usage.data ?? []} />}
          </Stack>
        </Card>
      </Grid>
    </Page>
  )
}
