export interface CheckboxProps {
  /** Texte affiché après la case. */
  label: string
  checked: boolean
  /** Reçoit directement le nouvel état coché. */
  onChange: (checked: boolean) => void
  disabled?: boolean
}

/** Case à cocher avec son libellé cliquable. */
export function Checkbox({ label, checked, onChange, disabled }: CheckboxProps) {
  return (
    <label>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} /> {label}
    </label>
  )
}
