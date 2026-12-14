import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router'
import { AuthLayout } from '@/components/layout'
import { Alert, Button, ErrorAlert, Field, Stack } from '@/components/ui'
import { useAuth } from '@/features/auth/AuthProvider'
import { useAction } from '@/lib/hooks/useAction'

export default function LoginPage() {
  const { user, sessionExpired, login } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const action = useAction()

  // Une fois connecté, retour à la page demandée avant la redirection vers la connexion.
  if (user) return <Navigate to={(location.state as { from?: string } | null)?.from ?? '/'} replace />

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    await action.run(() => login(email, password))
  }

  return (
    <AuthLayout title="Parking d'entreprise" subtitle="Partage des places de parking attribuées">
      {sessionExpired && !action.error && <Alert tone="info">Votre session a expiré : reconnectez-vous pour continuer.</Alert>}
      <ErrorAlert error={action.error} />

      <form onSubmit={onSubmit}>
        <Stack>
          <Field label="Email">
            <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </Field>
          <Field label="Mot de passe">
            <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          <Button variant="primary" type="submit" disabled={action.pending}>
            {action.pending ? 'Connexion…' : 'Se connecter'}
          </Button>
        </Stack>
      </form>
    </AuthLayout>
  )
}
