import { useEffect, useState } from 'react'
import { Page, Section } from '@/components/layout'
import { Alert, Button, Card, List, Loader, Row, Stack, Text } from '@/components/ui'
import { formatDayLong, nextWorkingDays } from '@/lib/dates'
import { mockApi, type ApiError, type MeDto } from '@/mocks/api'

export default function MySpotPage() {
  const [me, setMe] = useState<MeDto | null>(null)
  const [selected, setSelected] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    mockApi.mySituation().then(setMe).catch((e: ApiError) => setError(e.message))
  }, [reload])

  async function run(action: () => Promise<unknown>) {
    setError(null)
    try {
      await action()
      setSelected([])
      setReload((n) => n + 1)
    } catch (e) {
      const err = e as ApiError
      setError(err.fields ? Object.values(err.fields).join(' · ') : err.message)
    }
  }

  if (!me) return error ? <Alert tone="error">{error}</Alert> : <Loader />
  const upcoming = nextWorkingDays(15)

  return (
    <Page narrow>
      <h1>Ma place</h1>
      {error && <Alert tone="error">{error}</Alert>}
      {me.spot ? (
        <Card>
          <Stack>
            <p>Vous êtes titulaire de la place <strong>{me.spot.number}</strong> ({me.spot.level}). Libérez-la les jours où vous êtes absent.</p>
            <div className="release-grid">
              {upcoming.map((d) => {
                const isReleased = me.releases.includes(d)
                const taken = me.releasesTaken.includes(d)
                return (
                  <label key={d} className={`release-day${isReleased ? ' release-day--released' : ''}${taken ? ' release-day--taken' : ''}`}>
                    {isReleased ? (
                      <>
                        <span>{formatDayLong(d)}</span>
                        {taken ? <Text size="small">réservée par un collègue</Text> : <Button variant="ghost" size="small" onClick={() => run(() => mockApi.takeBack(d))}>Reprendre</Button>}
                      </>
                    ) : (
                      <>
                        <input type="checkbox" checked={selected.includes(d)} onChange={(e) => setSelected(e.target.checked ? [...selected, d] : selected.filter((x) => x !== d))} />
                        <span>{formatDayLong(d)}</span>
                      </>
                    )}
                  </label>
                )
              })}
            </div>
            <Button variant="primary" disabled={selected.length === 0} onClick={() => run(() => mockApi.release(selected))}>Libérer {selected.length} jour(s)</Button>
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
                  <Button variant="ghost" size="small" onClick={() => run(() => mockApi.cancel(b.day))}>Annuler</Button>
                </Row>
              </Card>
            )}
          />
        )}
      </Section>
    </Page>
  )
}
