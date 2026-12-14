import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Styles globaux en premier : les styles des composants (importés par App) passent après.
import './styles/main.scss'
import App from '@/app/App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
