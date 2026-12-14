import { useState, type FormEvent } from 'react'
import { Button, Checkbox, Field, Row, Select, Stack } from '@/components/ui'
import type { Role } from '@/lib/api/types'

export interface UserFormValues {
  displayName: string
  email: string
  /** Utilisé à la création uniquement. */
  password: string
  role: Role
  /** Compte actif (modification uniquement). */
  enabled: boolean
}

export const EMPTY_USER: UserFormValues = { displayName: '', email: '', password: '', role: 'USER', enabled: true }

const ROLES = [
  { value: 'USER', label: 'Utilisateur' },
  { value: 'ADMIN', label: 'Administrateur' },
]

export interface UserFormProps {
  /** `create` : avec mot de passe · `edit` : avec activation du compte. */
  mode: 'create' | 'edit'
  /** Valeurs de départ ; changer la `key` du composant pour le réinitialiser. */
  initial: UserFormValues
  onSubmit: (values: UserFormValues) => void
  /** Si fourni, affiche un bouton « Annuler ». */
  onCancel?: () => void
  /** Envoi en cours : le bouton de validation est désactivé. */
  pending?: boolean
  /** Erreurs par champ renvoyées par l'API (400 VALIDATION_ERROR). */
  fieldErrors?: Record<string, string>
}

/** Formulaire de création / modification d'un compte ; contrôles natifs (required, longueurs) + erreurs de l'API. */
export function UserForm({ mode, initial, onSubmit, onCancel, pending = false, fieldErrors = {} }: UserFormProps) {
  const [values, setValues] = useState(initial)
  const set = <K extends keyof UserFormValues>(key: K, value: UserFormValues[K]) => setValues((v) => ({ ...v, [key]: value }))

  function submit(event: FormEvent) {
    event.preventDefault()
    onSubmit(values)
  }

  return (
    <form onSubmit={submit}>
      <Stack>
        <h2>{mode === 'create' ? 'Nouvel utilisateur' : "Modifier l'utilisateur"}</h2>
        <Field label="Nom affiché" error={fieldErrors.displayName}>
          <input value={values.displayName} onChange={(e) => set('displayName', e.target.value)} required maxLength={100} />
        </Field>
        <Field label="Email" error={fieldErrors.email}>
          <input type="email" autoComplete="off" value={values.email} onChange={(e) => set('email', e.target.value)} required maxLength={255} />
        </Field>
        {mode === 'create' && (
          <Field label="Mot de passe" hint="8 à 100 caractères" error={fieldErrors.password}>
            <input type="password" autoComplete="new-password" value={values.password} onChange={(e) => set('password', e.target.value)} required minLength={8} maxLength={100} />
          </Field>
        )}
        <Field label="Rôle" error={fieldErrors.role}>
          <Select value={values.role} onChange={(role) => set('role', role as Role)} options={ROLES} />
        </Field>
        {mode === 'edit' && <Checkbox label="Compte actif" checked={values.enabled} onChange={(enabled) => set('enabled', enabled)} />}
        <Button variant="primary" type="submit" disabled={pending}>
          {mode === 'create' ? 'Créer' : 'Enregistrer'}
        </Button>
        {onCancel && (
          <Row>
            <Button variant="ghost" size="small" onClick={onCancel}>
              Annuler
            </Button>
          </Row>
        )}
      </Stack>
    </form>
  )
}
