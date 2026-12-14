import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import './Row.scss'

export interface RowProps {
  /** `between` : premier et dernier enfant aux extrémités. */
  justify?: 'start' | 'between'
  children: ReactNode
}

/** Aligne ses enfants sur une ligne, centrés verticalement ; passe à la ligne si la place manque. */
export function Row({ justify = 'start', children }: RowProps) {
  return <div className={cx('row', justify === 'between' && 'row--between')}>{children}</div>
}
