import './Loader.scss'

export interface LoaderProps {
  /** Texte affiché à côté de l'indicateur et lu par les lecteurs d'écran. */
  label?: string
}

/** Indicateur de chargement (spinner + texte), annoncé aux lecteurs d'écran (role="status"). */
export function Loader({ label = 'Chargement…' }: LoaderProps) {
  return (
    <div className="loading" role="status">
      {label}
    </div>
  )
}
