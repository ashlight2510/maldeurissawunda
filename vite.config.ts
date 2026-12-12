import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { matchmakingPlugin } from './server/matchmakingPlugin.ts'

export default defineConfig({
  plugins: [react(), tailwindcss(), matchmakingPlugin()],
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
})
