import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { OWNER, type OwnerKey } from './src/legal/owner.ts'

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Fills {{owner.key}} tokens in the legal pages from src/legal/owner.ts.
// Unfilled values (starting with "[") render as a visible «[...]» marker.
function legalOwner(): Plugin {
  return {
    name: 'blend-legal-owner',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace(/\{\{owner\.(\w+)\}\}/g, (_, key: string) => {
          if (!(key in OWNER)) throw new Error(`legalOwner: unknown token {{owner.${key}}}`)
          const value = OWNER[key as OwnerKey]
          if (value.startsWith('[')) return `<mark class="ph">«${escapeHtml(value)}»</mark>`
          const safe = escapeHtml(value)
          return key === 'email' ? `<a href="mailto:${safe}">${safe}</a>` : safe
        })
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), legalOwner()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        links: resolve(__dirname, 'links/index.html'),
        privacy: resolve(__dirname, 'privacy/index.html'),
        cookies: resolve(__dirname, 'cookies/index.html'),
        terms: resolve(__dirname, 'terms/index.html'),
        kafesLamia: resolve(__dirname, 'kafes-lamia/index.html'),
        notFound: resolve(__dirname, '404.html'),
        forbidden: resolve(__dirname, '403.html'),
        serverError: resolve(__dirname, '500.html'),
        maintenance: resolve(__dirname, 'maintenance.html'),
      },
    },
  },
})
