import { useState } from 'react'
import { Page, Section } from '@/components/layout'
import { Alert, Button, Card, ErrorAlert, List, Loader, Row, Stack, Text } from '@/components/ui'
import { parkingApi } from '@/features/parking/api'
import { ReleaseCalendar } from '@/features/parking/components'
import { formatDayLong, nextWorkingDays } from '@/lib/dates'
import { useAction } from '@/lib/hooks/useAction'
import { useAsync } from '@/lib/hooks/useAsync'

export default function MySpotPage() {
  const situation = useAsync(() => parkingApi.me(), [])
  const [selected, setSelected] = useState<string[]>([])
  const action = useAction()

  async function act(request: () => Promise<unknown>, done: string) {
    if (!(await action.run(request, done))) return
    setSelected([])
    situation.reload()
  }

  const me = situation.data
  if (!me) return situation.error ? <ErrorAlert error={situation.error} onRetry={situation.reload} /> : <Loader />
  const upcoming = nextWorkingDays(15)

  return (
    <Page narrow>
      <h1>Ma place</h1>
      {action.success && <Alert tone="success">{action.success}</Alert>}
      <ErrorAlert error={action.error} />
      <ErrorAlert error={situation.error} onRetry={situation.reload} />
      {me.spot ? (
        <Card>
          <Stack>
            <p>Vous êtes titulaire de la place <strong>{me.spot.number}</strong> ({me.spot.level}). Libérez-la les jours où vous êtes absent.</p>
            <ReleaseCalendar
              days={upcoming}
              released={me.releases}
              taken={me.releasesTaken}
              selected={selected}
              onSelectedChange={setSelected}
              onTakeBack={(d) => act(() => parkingApi.takeBack(d), `Place reprise pour le ${formatDayLong(d)}.`)}
              disabled={action.pending}
            />
            <Button variant="primary" disabled={selected.length === 0 || action.pending} onClick={() => act(() => parkingApi.release(selected), `${selected.length} jour(s) libéré(s).`)}>
              Libérer {selected.length} jour(s)
            </Button>
          </Stack>
        </Card>
      ) : (
        <Text as="p" tone="muted">Vous n'avez pas de place attitrée : réservez une place libérée depuis « Places du jour ».</Text>
      )}
      <Section title="Mes réservations">
        {me.bookings.length === 0 ? <Text as="p" tone="muted">Aucune.</Text> : (
          <List
            items={me.bookings}
            getKey={(b) => b.id}
            renderItem={(b) => (
              <Card>
                <Row justify="between">
                  <span>{formatDayLong(b.day)} — place <strong>{b.spotNumber}</strong> ({b.level})</span>
                  <Button variant="ghost" size="small" disabled={action.pending} onClick={() => act(() => parkingApi.cancel(b.day), 'Réservation annulée.')}>
                    Annuler
                  </Button>
                </Row>
              </Card>
            )}
          />
        )}
      </Section>
    </Page>
  )
}
