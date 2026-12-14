import type { Preview } from '@storybook/react-vite'
// Styles globaux (reset, typographie) : les styles propres à chaque composant sont importés par le composant lui-même.
import '../src/styles/main.scss'

const preview: Preview = {
  // Page de documentation générée pour chaque composant (props = contrat d'utilisation).
  tags: ['autodocs'],
  parameters: {
    controls: { expanded: true },
  },
}

export default preview
