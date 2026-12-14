import { useState } from 'react'
import { Page, PageHeader } from '@/components/layout'
import { Alert, Button, EmptyState, ErrorAlert, Loader } from '@/components/ui'
import { parkingApi } from '@/features/parking/api'
import { DayTabs, ParkingMap } from '@/features/parking/components'
import { nextWorkingDays, today } from '@/lib/dates'
import { useAction } from '@/lib/hooks/useAction'
import { useAsync } from '@/lib/hooks/useAsync'

export default function DayPage() {
  const days = [today(), ...nextWorkingDays(7)]
  const [date, setDate] = useState(days[1])
  const day = useAsync(() => parkingApi.day(date), [date])
  const action = useAction()

  async function act(request: () => Promise<unknown>, done: string) {
    if (await action.run(request, done)) day.reload()
  }

  // la situation affichée est toujours celle du jour sélectionné (pas celle du jour précédent pendant le chargement)
  const view = day.data?.day === date ? day.data : undefined
  const mine = view?.spots.find((s) => s.mine && s.state === 'BOOKED')

  return (
    <Page>
      <PageHeader title="Places du jour" subtitle={view ? `${view.freeSpots} place(s) libre(s)` : '…'} />
      <DayTabs days={days} value={date} onChange={setDate} />
      {action.success && <Alert tone="success">{action.success}</Alert>}
      <ErrorAlert error={action.error} />
      <ErrorAlert error={day.error} onRetry={day.reload} />
      {!view ? (
        day.loading && <Loader />
      ) : !view.workingDay ? (
        <EmptyState>Jour non ouvré.</EmptyState>
      ) : view.spots.length === 0 ? (
        <EmptyState>Aucune place dans le parking pour l'instant.</EmptyState>
      ) : (
        <>
          {mine && (
            <Alert
              tone="info"
              action={
                <Button variant="ghost" size="small" disabled={action.pending} onClick={() => act(() => parkingApi.cancel(date), 'Réservation annulée.')}>
                  Annuler
                </Button>
              }
            >
              Vous avez la place {mine.number} ce jour-là.
            </Alert>
          )}
          <ParkingMap
            spots={view.spots}
            disabled={action.pending}
            onBook={mine ? undefined : (s) => act(() => parkingApi.book(date, s.spotId), `Place ${s.number} réservée.`)}
          />
        </>
      )}
    </Page>
  )
}
