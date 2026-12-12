import { useEffect, useState } from 'react'
import { mockApi, nextWorkingDays, type ApiError, type MeDto } from '../mocks/api'

const label = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })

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

  if (!me) return error ? <div className="alert alert--error">{error}</div> : <div className="loading">Chargement…</div>
  const upcoming = nextWorkingDays(15)

  return (
    <div className="narrow-page">
      <h1>Ma place</h1>
      {error && <div className="alert alert--error">{error}</div>}
      {me.spot ? (
        <div className="card stack">
          <p>Vous êtes titulaire de la place <strong>{me.spot.number}</strong> ({me.spot.level}). Libérez-la les jours où vous êtes absent.</p>
          <div className="release-grid">
            {upcoming.map((d) => {
              const isReleased = me.releases.includes(d)
              const taken = me.releasesTaken.includes(d)
              return (
                <label key={d} className={`release-day${isReleased ? ' release-day--released' : ''}${taken ? ' release-day--taken' : ''}`}>
                  {isReleased ? (
                    <>
                      <span>{label(d)}</span>
                      {taken ? <span className="small">réservée par un collègue</span> : <button type="button" className="btn btn--ghost btn--small" onClick={() => run(() => mockApi.takeBack(d))}>Reprendre</button>}
                    </>
                  ) : (
                    <>
                      <input type="checkbox" checked={selected.includes(d)} onChange={(e) => setSelected(e.target.checked ? [...selected, d] : selected.filter((x) => x !== d))} />
                      <span>{label(d)}</span>
                    </>
                  )}
                </label>
              )
            })}
          </div>
          <button className="btn btn--primary" disabled={selected.length === 0} onClick={() => run(() => mockApi.release(selected))}>Libérer {selected.length} jour(s)</button>
        </div>
      ) : (
        <p className="muted">Vous n'avez pas de place attitrée : réservez une place libérée depuis « Places du jour ».</p>
      )}
      <div className="section">
        <h2>Mes réservations</h2>
        {me.bookings.length === 0 ? <p className="muted">Aucune.</p> : (
          <ul className="stack stack--small">
            {me.bookings.map((b) => (
              <li key={b.id} className="card row row--between">
                <span>{label(b.day)} — place <strong>{b.spotNumber}</strong> ({b.level})</span>
                <button className="btn btn--ghost btn--small" onClick={() => run(() => mockApi.cancel(b.day))}>Annuler</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
