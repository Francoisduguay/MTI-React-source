import { useEffect, useState } from 'react'
import { mockApi, nextWorkingDays, type ApiError, type DayDto, type SpotState } from '../mocks/api'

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
          <button key={d} role="tab" aria-selected={d === date} className={`btn btn--small${d === date ? ' btn--primary' : ''}`} onClick={() => setDate(d)}>
            {new Date(`${d}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
          </button>
        ))}
      </div>
      {message && <div className="alert alert--success">{message}</div>}
      {error && <div className="alert alert--error">{error}</div>}
      {!view ? <div className="loading">Chargement…</div> : !view.workingDay ? <div className="empty">Jour non ouvré.</div> : (
        <>
          {mine && (
            <div className="alert alert--info row row--between">
              Vous avez la place {mine.number} ce jour-là.
              <button className="btn btn--ghost btn--small" onClick={() => run(() => mockApi.cancel(date), 'Réservation annulée.')}>Annuler</button>
            </div>
          )}
          <ul className="parking">
            {view.spots.map((s) => (
              <li key={s.spotId} className={`spot spot--${s.state.toLowerCase()}${s.mine ? ' spot--mine' : ''}`}>
                <span className="spot__number">{s.number}</span>
                <span className="small">{s.level}</span>
                <span className="small">{LABELS[s.state]}</span>
                {s.occupantName && <span className="small strong">{s.occupantName}</span>}
                {(s.state === 'FREE' || s.state === 'RELEASED') && !mine && (
                  <button className="btn btn--primary btn--small" onClick={() => run(() => mockApi.book(date, s.spotId), `Place ${s.number} réservée.`)}>Réserver</button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
