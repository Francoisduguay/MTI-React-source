import { Alert } from '../Alert/Alert'
import { Button } from '../Button/Button'

export interface ErrorAlertProps {
  /** Erreur au format de l'API ; rien n'est affiché si elle est absente. */
  error: { message: string; fields?: Record<string, string> } | null | undefined
  /** Si fourni, affiche un bouton « Réessayer ». */
  onRetry?: () => void
}

/**
 * Spécialisation d'Alert pour les erreurs de l'API : affiche le détail par champ (400 de validation)
 * plutôt que le message générique, et propose de réessayer quand c'est utile (chargement).
 */
export function ErrorAlert({ error, onRetry }: ErrorAlertProps) {
  if (!error) return null
  const text = error.fields ? Object.values(error.fields).join(' · ') : error.message
  return (
    <Alert tone="error" action={onRetry && <Button size="small" onClick={onRetry}>Réessayer</Button>}>
      {text}
    </Alert>
  )
}
