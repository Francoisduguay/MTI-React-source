import { useState, type FormEvent } from 'react'
import { Button } from '../Button/Button'
import './SearchForm.scss'

export interface SearchFormProps {
  /** Nom accessible du champ (lu par les lecteurs d'écran). */
  label: string
  placeholder?: string
  /** Terme initial. */
  defaultValue?: string
  /** Reçoit le terme saisi (sans espaces superflus) à la validation (Entrée ou bouton). */
  onSearch: (term: string) => void
}

/** Champ de recherche + bouton : la recherche part à la validation, pas à chaque frappe. */
export function SearchForm({ label, placeholder, defaultValue = '', onSearch }: SearchFormProps) {
  const [term, setTerm] = useState(defaultValue)

  function submit(event: FormEvent) {
    event.preventDefault()
    onSearch(term.trim())
  }

  return (
    <form className="search-form" role="search" onSubmit={submit}>
      <input type="search" aria-label={label} placeholder={placeholder} value={term} onChange={(e) => setTerm(e.target.value)} />
      <Button type="submit">Rechercher</Button>
    </form>
  )
}
