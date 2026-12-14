import type { ButtonHTMLAttributes } from 'react'
import { cx } from '@/lib/cx'
import './Button.scss'

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'style'> {
  /** `primary` : action principale de l'écran · `danger` : action destructrice · `ghost` : action secondaire discrète. */
  variant?: 'default' | 'primary' | 'danger' | 'ghost'
  /** `small` : onglets, listes, en-têtes. */
  size?: 'medium' | 'small'
}

/**
 * Bouton d'action. Accepte tous les attributs natifs d'un `<button>` (onClick, disabled, role, aria-*…),
 * sauf `className` et `style` : l'apparence passe uniquement par `variant` et `size`.
 * `type="button"` par défaut : préciser `type="submit"` pour valider un formulaire.
 */
export function Button({ variant = 'default', size = 'medium', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx('btn', variant !== 'default' && `btn--${variant}`, size === 'small' && 'btn--small')}
      {...props}
    />
  )
}
