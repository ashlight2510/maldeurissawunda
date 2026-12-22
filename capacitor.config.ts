import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.battleboard.arena',
  appName: '말들이싸운다',
  webDir: 'dist-app',
  backgroundColor: '#ffcb3d',
  plugins: { SystemBars: { insetsHandling: 'css', style: 'LIGHT' } },
}

export default config
