import { useCallback, useEffect, useState, type DependencyList } from 'react'
import { asApiError } from '@/lib/api/errors'
import type { ApiError } from '@/lib/api/types'

export interface AsyncState<T> {
  /** Dernière donnée reçue ; conservée pendant un rechargement. */
  data: T | undefined
  error: ApiError | null
  loading: boolean
  /** Relance le chargement (bouton « Réessayer », après une action…). */
  reload: () => void
}

/**
 * Charge une donnée à l'affichage et à chaque changement de `deps`.
 * `load` peut renvoyer null pour ne rien charger (saisie incomplète).
 * Une réponse arrivée après un changement de `deps` est ignorée (pas d'affichage d'une donnée périmée).
 */
export function useAsync<T>(load: () => Promise<T> | null, deps: DependencyList): AsyncState<T> {
  const [state, setState] = useState<Omit<AsyncState<T>, 'reload'>>({ data: undefined, error: null, loading: true })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const promise = load()
    if (!promise) {
      setState({ data: undefined, error: null, loading: false })
      return
    }
    let current = true
    setState((s) => ({ ...s, error: null, loading: true }))
    promise.then(
      (data) => current && setState({ data, error: null, loading: false }),
      (e: unknown) => current && setState((s) => ({ ...s, error: asApiError(e), loading: false })),
    )
    return () => {
      current = false
    }
    // `load` change à chaque rendu : on suit les dépendances fournies par l'appelant (+ version pour reload).
  }, [...deps, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return { ...state, reload }
}
