import { useEffect, useState } from 'react'
import { Page } from '@/components/layout'
import { Alert, Button, Card, Grid, ProgressBar, Row, Select, Stack, Table, Text } from '@/components/ui'
import { mockApi, type ApiError, type SpotDto, type UsageDto, type UserSummary } from '@/mocks/api'

export default function ParkingAdminPage() {
  const [spots, setSpots] = useState<SpotDto[]>([])
  const [usage, setUsage] = useState<UsageDto[]>([])
  const [people, setPeople] = useState<UserSummary[]>([])
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7))
  const [number, setNumber] = useState('')
  const [level, setLevel] = useState('')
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
          <Table
            compact
            rows={spots}
            rowKey={(s) => s.id}
            columns={[
              { key: 'spot', render: (s) => <><strong>{s.number}</strong><Text as="div" tone="muted" size="small">{s.level}</Text></> },
              {
                key: 'holder',
                render: (s) => (
                  <Select
                    aria-label={`Titulaire de ${s.number}`}
                    value={s.holderId ?? ''}
                    placeholder="Sans titulaire"
                    options={people.map((p) => ({ value: p.id, label: p.displayName }))}
                    onChange={(holderId) => run(() => mockApi.setHolder(s.id, holderId || null))}
                  />
                ),
              },
            ]}
          />
          <div className="row section">
            <input placeholder="Numéro (ex. C-01)" value={number} onChange={(e) => setNumber(e.target.value)} />
            <input placeholder="Niveau" value={level} onChange={(e) => setLevel(e.target.value)} />
            <Button size="small" onClick={() => run(() => mockApi.createSpot(number, level)).then(() => { setNumber(''); setLevel('') })}>Ajouter</Button>
          </div>
        </Card>
        <Card>
          <Stack gap="small">
            <Row justify="between">
              <h2>Utilisation</h2>
              <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
            </Row>
            {usage.map((u) => (
              <div key={u.spotId} className="usage-row">
                <strong>{u.number}</strong>
                <ProgressBar value={u.rate} max={100} label={`Utilisation de ${u.number}`} />
                <span className="num">{u.rate} % ({u.usedDays}/{u.workingDays} j)</span>
              </div>
            ))}
          </Stack>
        </Card>
      </Grid>
    </Page>
  )
}
