import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { AuthLayout } from '@/components/layout'
import { Alert, Badge, Button, Field, Stack, Text } from '@/components/ui'
import { useAuth } from '@/features/auth/AuthProvider'
import { mockApi, type ApiError } from '@/mocks/api'


export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const accounts = mockApi.demoAccounts()

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await mockApi.login(email, password)
      login(res.user)
      navigate('/', { replace: true })
    } catch (e) {
      setError((e as ApiError).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Parking d'entreprise" subtitle="Partage des places de parking attribuées">
      {error && <Alert tone="error">{error}</Alert>}

      <form onSubmit={onSubmit}>
        <Stack>
          <Field label="Email">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </Field>
          <Field label="Mot de passe">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? 'Connexion…' : 'Se connecter'}
          </Button>
        </Stack>
      </form>

      <div className="login__demo">
        <h2>Comptes de démonstration</h2>
        <table className="table table--compact">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Email</th>
              <th>Mot de passe</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {accounts.map((a) => (
              <tr key={a.email}>
                <td>
                  {a.displayName}
                  {a.role === 'ADMIN' && <Badge tone="accent">admin</Badge>}
                  {a.note && <Text as="div" tone="muted" size="small">{a.note}</Text>}
                </td>
                <td>{a.email}</td>
                <td>
                  <code>{a.password}</code>
                </td>
                <td>
                  <Button
                    variant="ghost"
                    size="small"
                    onClick={() => {
                      setEmail(a.email)
                      setPassword(a.password)
                    }}
                  >
                    Utiliser
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Text as="p" tone="muted" size="small">Données en mémoire : elles sont réinitialisées à chaque rechargement de la page.</Text>
      </div>
    </AuthLayout>
  )
}
