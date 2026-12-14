import type { ReactNode } from 'react'
import { Card, Stack, Text } from '@/components/ui'
import './AuthLayout.scss'

export interface AuthLayoutProps {
  /** Nom de l'application. */
  title: string
  /** Phrase d'accroche sous le titre. */
  subtitle?: string
  /** Formulaire et messages. */
  children: ReactNode
}

/** Gabarit des pages publiques (connexion) : carte centrée sur un fond dégradé. */
export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <main className="auth-layout">
      <div className="auth-layout__card">
        <Card>
          <Stack>
            <h1 className="auth-layout__title">{title}</h1>
            {subtitle && <Text as="p" tone="muted">{subtitle}</Text>}
            {children}
          </Stack>
        </Card>
      </div>
    </main>
  )
}
