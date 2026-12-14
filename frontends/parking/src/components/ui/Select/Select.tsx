import type { SelectHTMLAttributes } from 'react'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className' | 'style' | 'value' | 'onChange' | 'children'> {
  /** Valeur sélectionnée (`''` = aucune). */
  value: string
  options: SelectOption[]
  /** Reçoit directement la valeur choisie. */
  onChange: (value: string) => void
  /** Si fourni, ajoute en tête une option vide portant ce texte (« Sans titulaire »…). */
  placeholder?: string
}

/**
 * Liste déroulante native pilotée par un tableau d'options, sans habillage propre :
 * dans un `<Field>`, elle prend le style des champs ; seule (dans un tableau), le style natif.
 * Hors d'un `<Field>`, donner un `aria-label`.
 */
export function Select({ value, options, onChange, placeholder, ...props }: SelectProps) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} {...props}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}
