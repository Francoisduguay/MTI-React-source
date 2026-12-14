import { useEffect, useState } from 'react'
import { Alert, Button, EmptyState, Loader, Text } from '@/components/ui'
import { formatDayShort, nextWorkingDays } from '@/lib/dates'
import { mockApi, type ApiError, type DayDto, type SpotState } from '@/mocks/api'

const LABELS: Record<SpotState, string> = { HOLDER: 'Titulaire présent', RELEASED: 'Libérée', FREE: 'Libre', BOOKED: 'Réservée' }

export default function DayPage() {
  const days = [new Date().toISOString().slice(0, 10), ...nextWorkingDays(7)].filter((d, i, all) => all.indexOf(d) === i)
  const [date, setDate] = useState(days[1] ?? days[0])
  const [view, setView] = useState<DayDto | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    setView(null)
    mockApi.day(date).then(setView).catch((e: ApiError) => setError(e.message))
  }, [date, reload])

  async function run(action: () => Promise<unknown>, done: string) {
    setError(null)
    setMessage(null)
    try {
      await action()
      setMessage(done)
      setReload((n) => n + 1)
    } catch (e) {
      const err = e as ApiError
      setError(err.fields ? Object.values(err.fields).join(' · ') : err.message)
    }
  }

  const mine = view?.spots.find((s) => s.mine && s.state === 'BOOKED')

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Places du jour</h1>
          <p>{view ? `${view.freeSpots} place(s) libre(s)` : '…'}</p>
        </div>
      </div>
      <div className="row filters" role="tablist" aria-label="Jour">
        {days.map((d) => (
          <Button key={d} role="tab" aria-selected={d === date} size="small" variant={d === date ? 'primary' : 'default'} onClick={() => setDate(d)}>
            {formatDayShort(d)}
          </Button>
        ))}
      </div>
      {message && <Alert tone="success">{message}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}
      {!view ? <Loader /> : !view.workingDay ? <EmptyState>Jour non ouvré.</EmptyState> : (
        <>
          {mine && (
            <Alert tone="info" action={<Button variant="ghost" size="small" onClick={() => run(() => mockApi.cancel(date), 'Réservation annulée.')}>Annuler</Button>}>
              Vous avez la place {mine.number} ce jour-là.
            </Alert>
          )}
          <ul className="parking">
            {view.spots.map((s) => (
              <li key={s.spotId} className={`spot spot--${s.state.toLowerCase()}${s.mine ? ' spot--mine' : ''}`}>
                <span className="spot__number">{s.number}</span>
                <Text size="small">{s.level}</Text>
                <Text size="small">{LABELS[s.state]}</Text>
                {s.occupantName && <Text size="small" strong>{s.occupantName}</Text>}
                {(s.state === 'FREE' || s.state === 'RELEASED') && !mine && (
                  <Button variant="primary" size="small" onClick={() => run(() => mockApi.book(date, s.spotId), `Place ${s.number} réservée.`)}>Réserver</Button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
