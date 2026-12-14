import type { ReactNode } from 'react'
import './Field.scss'

export interface FieldProps {
  /** Libellé du champ : il est relié au contrôle (le tout est un `<label>`). */
  label: string
  /** Le contrôle saisi : `<input>`… */
  children: ReactNode
}

/** Champ de formulaire : libellé au-dessus du contrôle, qui reçoit l'habillage commun (bordure, focus, pleine largeur). */
export function Field({ label, children }: FieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  )
}
