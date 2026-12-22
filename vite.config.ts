import { rmSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { loadEnv, type Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import { matchmakingPlugin } from './server/matchmakingPlugin.ts'

/** The Android build is offline: no ads, analytics, service worker or site files. */
function offlineApp(): Plugin {
  return {
    name: 'offline-app',
    transformIndexHtml: (html) => html.replace(/<!-- web-only -->[\s\S]*?<!-- \/web-only -->/g, ''),
    closeBundle() {
      const siteFiles = ['CNAME', '_headers', '_redirects', 'ads.txt', 'brand', 'ff-share.js']
      siteFiles.push('manifest.webmanifest', 'privacy.html', 'robots.txt', 'sitemap.xml', 'sw.js')
      for (const f of siteFiles) rmSync(`dist-app/${f}`, { recursive: true, force: true })
    },
  }
}

// `vite build` makes the website, `vite build --mode app` the bundle for Android.
export default defineConfig(({ mode }) => {
  const app = mode === 'app'
  const env = loadEnv(mode, process.cwd(), '')
  const url = env.VITE_SUPABASE_URL || env.SUPABASE_URL || ''
  const key = env.VITE_SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY || ''
  const local = { host: '127.0.0.1', port: 4731, strictPort: true }
  return {
    plugins: [react(), tailwindcss(), app ? offlineApp() : matchmakingPlugin()],
    build: { outDir: app ? 'dist-app' : 'dist' },
    define: {
      __ONLINE__: JSON.stringify(!app),
      'import.meta.env.SUPABASE_URL': JSON.stringify(url),
      'import.meta.env.SUPABASE_ANON_KEY': JSON.stringify(key),
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(url),
      'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(key),
    },
    server: local,
    preview: local,
    test: { testTimeout: 30_000 },
  }
})
