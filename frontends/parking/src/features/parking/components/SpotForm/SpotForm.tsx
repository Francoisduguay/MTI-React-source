import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui'
import './SpotForm.scss'

export interface SpotFormProps {
  /** Création demandée ; si la promesse renvoie `false` (échec), la saisie est conservée, sinon elle est vidée. */
  onSubmit: (number: string, level: string) => Promise<unknown>
  /** Envoi en cours : le bouton est désactivé. */
  pending?: boolean
}

/** Ajout d'une place : numéro (ex. C-01) et niveau, sur une ligne. */
export function SpotForm({ onSubmit, pending = false }: SpotFormProps) {
  const [number, setNumber] = useState('')
  const [level, setLevel] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    if ((await onSubmit(number, level)) === false) return
    setNumber('')
    setLevel('')
  }

  return (
    <form className="spot-form" onSubmit={submit}>
      <input aria-label="Numéro de la place" placeholder="Numéro (ex. C-01)" value={number} onChange={(e) => setNumber(e.target.value)} />
      <input aria-label="Niveau" placeholder="Niveau" value={level} onChange={(e) => setLevel(e.target.value)} />
      <Button type="submit" size="small" disabled={pending}>
        Ajouter
      </Button>
    </form>
  )
}
