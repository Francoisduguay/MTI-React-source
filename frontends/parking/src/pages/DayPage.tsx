import { useEffect, useState } from 'react'
import { Page, PageHeader } from '@/components/layout'
import { Alert, Button, EmptyState, Loader } from '@/components/ui'
import { DayTabs, ParkingMap } from '@/features/parking/components'
import { nextWorkingDays } from '@/lib/dates'
import { mockApi, type ApiError, type DayDto } from '@/mocks/api'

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
    <Page>
      <PageHeader title="Places du jour" subtitle={view ? `${view.freeSpots} place(s) libre(s)` : '…'} />
      <DayTabs days={days} value={date} onChange={setDate} />
      {message && <Alert tone="success">{message}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}
      {!view ? <Loader /> : !view.workingDay ? <EmptyState>Jour non ouvré.</EmptyState> : (
        <>
          {mine && (
            <Alert tone="info" action={<Button variant="ghost" size="small" onClick={() => run(() => mockApi.cancel(date), 'Réservation annulée.')}>Annuler</Button>}>
              Vous avez la place {mine.number} ce jour-là.
            </Alert>
          )}
          <ParkingMap spots={view.spots} onBook={mine ? undefined : (s) => run(() => mockApi.book(date, s.spotId), `Place ${s.number} réservée.`)} />
        </>
      )}
    </Page>
  )
}
