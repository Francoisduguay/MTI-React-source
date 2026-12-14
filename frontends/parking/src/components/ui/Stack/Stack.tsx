import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import './Stack.scss'

export interface StackProps {
  /** Espacement vertical entre les enfants. */
  gap?: 'medium' | 'small'
  children: ReactNode
}

/** Empile ses enfants verticalement avec un espacement régulier. */
export function Stack({ gap = 'medium', children }: StackProps) {
  return <div className={cx('stack', gap === 'small' && 'stack--small')}>{children}</div>
}
