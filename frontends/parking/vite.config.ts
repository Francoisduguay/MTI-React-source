import { fileURLToPath } from 'node:url'
import { defineConfig, type ProxyOptions } from 'vite'
import react from '@vitejs/plugin-react'

// Le backend n'autorise en CORS que les ports 5101 à 5111 (et il ne faut pas le modifier) :
// le front appelle donc /api sur sa propre origine et Vite relaie vers l'API.
const api: ProxyOptions = {
  target: process.env.API_URL ?? 'http://localhost:8080',
  // Sans en-tête Origin, Spring traite l'appel comme une requête du même site (pas de contrôle CORS).
  configure: (proxy) => proxy.on('proxyReq', (req) => req.removeHeader('origin')),
}

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { port: 5127, proxy: { '/api': api } },
  preview: { port: 5127, proxy: { '/api': api } },
})
