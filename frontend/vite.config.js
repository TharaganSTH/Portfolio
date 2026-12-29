import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { DEFAULT_SITE_URL, replaceSiteUrl } from './scripts/site-metadata.mjs'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  // Prefer explicit deployment configuration; previews use the production
  // canonical by default instead of advertising an ephemeral Vercel URL.
  const siteUrl = env.SITE_URL || env.VITE_SITE_URL || DEFAULT_SITE_URL
  return {
    plugins: [
      react(),
      {
        name: 'portfolio-site-metadata',
        transformIndexHtml: { order: 'pre', handler: (html) => replaceSiteUrl(html, siteUrl) },
      },
    ],
  }
})
