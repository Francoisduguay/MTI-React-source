import type { ReactNode } from 'react'
import './Field.scss'

export interface FieldProps {
  /** Libellé du champ : il est relié au contrôle (le tout est un `<label>`). */
  label: string
  /** Le contrôle saisi : `<input>`, `<Select>`… */
  children: ReactNode
  /** Message d'aide affiché sous le contrôle. */
  hint?: string
  /** Message d'erreur affiché sous le contrôle (remplace l'aide). */
  error?: string
}

/** Champ de formulaire : libellé au-dessus du contrôle, qui reçoit l'habillage commun (bordure, focus, pleine largeur). */
export function Field({ label, children, hint, error }: FieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error ? <small className="field__error">{error}</small> : hint && <small className="field__hint">{hint}</small>}
    </label>
  )
}
