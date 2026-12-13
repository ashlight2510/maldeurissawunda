import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import { matchmakingPlugin } from './server/matchmakingPlugin.ts'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const supabaseUrl = env.SUPABASE_URL || env.VITE_SUPABASE_URL || ''
  const supabaseAnon = env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || ''
  const checkout =
    env.PREMIUM_CHECKOUT_URL || env.VITE_PREMIUM_CHECKOUT_URL || ''

  return {
    plugins: [react(), tailwindcss(), matchmakingPlugin()],
    define: {
      // Cursor App Secrets use SUPABASE_* (VITE_ names are reserved for bind-app-secrets).
      'import.meta.env.SUPABASE_URL': JSON.stringify(supabaseUrl),
      'import.meta.env.SUPABASE_ANON_KEY': JSON.stringify(supabaseAnon),
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(
        env.VITE_SUPABASE_URL || supabaseUrl,
      ),
      'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(
        env.VITE_SUPABASE_ANON_KEY || supabaseAnon,
      ),
      'import.meta.env.VITE_PREMIUM_CHECKOUT_URL': JSON.stringify(checkout),
      'import.meta.env.PREMIUM_CHECKOUT_URL': JSON.stringify(checkout),
      'import.meta.env.ADMOB_ANDROID_APP_ID': JSON.stringify(
        env.ADMOB_ANDROID_APP_ID || '',
      ),
      'import.meta.env.ADMOB_BANNER_ID': JSON.stringify(env.ADMOB_BANNER_ID || ''),
      'import.meta.env.REVENUECAT_API_KEY': JSON.stringify(
        env.REVENUECAT_API_KEY || '',
      ),
    },
    server: {
      host: '127.0.0.1',
      port: 4731,
      strictPort: true,
    },
    preview: {
      host: '127.0.0.1',
      port: 4731,
      strictPort: true,
    },
  }
})
