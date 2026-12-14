import { useState } from 'react'
import { asApiError } from '@/lib/api/errors'
import type { ApiError } from '@/lib/api/types'

/**
 * Exécute une action utilisateur (réservation, libération, création…) et expose son état :
 * `pending` pour désactiver les boutons (pas de double envoi), `error` et `success` pour le retour à l'utilisateur.
 */
export function useAction() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  /** Renvoie true si l'action a réussi. */
  async function run(action: () => Promise<unknown>, successMessage?: string): Promise<boolean> {
    setPending(true)
    setError(null)
    setSuccess(null)
    try {
      await action()
      setSuccess(successMessage ?? null)
      return true
    } catch (e) {
      setError(asApiError(e))
      return false
    } finally {
      setPending(false)
    }
  }

  return { run, pending, error, success }
}
