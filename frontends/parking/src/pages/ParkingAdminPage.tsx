import { useEffect, useState } from 'react'
import { Page } from '@/components/layout'
import { Alert, Card, Grid, Row, Stack } from '@/components/ui'
import { SpotForm, SpotHolderTable, UsageList } from '@/features/parking/components'
import { mockApi, type ApiError, type SpotDto, type UsageDto, type UserSummary } from '@/mocks/api'

export default function ParkingAdminPage() {
  const [spots, setSpots] = useState<SpotDto[]>([])
  const [usage, setUsage] = useState<UsageDto[]>([])
  const [people, setPeople] = useState<UserSummary[]>([])
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7))
  const [error, setError] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    mockApi.listSpots().then(setSpots).catch((e: ApiError) => setError(e.message))
    mockApi.candidates().then(setPeople).catch(() => setPeople([]))
  }, [reload])

  useEffect(() => {
    mockApi.usage(month).then(setUsage).catch((e: ApiError) => setError(e.message))
  }, [month, reload])

  async function run(action: () => Promise<unknown>) {
    setError(null)
    try {
      await action()
      setReload((n) => n + 1)
    } catch (e) {
      const err = e as ApiError
      setError(err.fields ? Object.values(err.fields).join(' · ') : err.message)
    }
  }

  return (
    <Page>
      <h1>Administration du parking</h1>
      {error && <Alert tone="error">{error}</Alert>}
      <Grid>
        <Card>
          <h2>Places et titulaires</h2>
          <SpotHolderTable spots={spots} people={people} onHolderChange={(s, holderId) => run(() => mockApi.setHolder(s.id, holderId))} />
          <SpotForm onSubmit={(number, level) => run(() => mockApi.createSpot(number, level))} />
        </Card>
        <Card>
          <Stack gap="small">
            <Row justify="between">
              <h2>Utilisation</h2>
              <input type="month" aria-label="Mois" value={month} onChange={(e) => setMonth(e.target.value)} />
            </Row>
            <UsageList usage={usage} />
          </Stack>
        </Card>
      </Grid>
    </Page>
  )
}
