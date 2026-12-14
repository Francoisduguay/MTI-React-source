import './ProgressBar.scss'

export interface ProgressBarProps {
  value: number
  max: number
  /** Nom lu par les lecteurs d'écran (« Utilisation de A-01 »). */
  label: string
}

/** Barre de progression fine et arrondie (`<progress>` natif : la largeur vient de value / max, pas de style inline). */
export function ProgressBar({ value, max, label }: ProgressBarProps) {
  return <progress className="progress-bar" value={value} max={max} aria-label={label} />
}
