import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/outfit/400.css'
import '@fontsource/outfit/500.css'
import '@fontsource/outfit/600.css'
import '@fontsource/outfit/700.css'
import '@fontsource/dm-sans/400.css'
import '@fontsource/dm-sans/500.css'
import '@fontsource/dm-sans/700.css'
import '@fontsource/cinzel/500.css'
import '@fontsource/cinzel/700.css'
import '@fontsource/cinzel/900.css'
import '@fontsource/spectral/400.css'
import '@fontsource/spectral/400-italic.css'
import '@fontsource/spectral/600.css'
import '@fontsource/press-start-2p/400.css'
import '@fontsource/black-han-sans/400.css'
import './index.css'
import App from './App'
import { ErrorBoundary } from './components/ErrorBoundary'
import { I18nProvider } from './lib/i18n/I18nProvider'
import { registerServiceWorker } from './lib/registerSw'

registerServiceWorker()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <ErrorBoundary
        title="말들이싸운다"
        body="화면이 깨졌어요. 새로고침 후 다시 시도해 주세요."
        reloadLabel="새로고침"
      >
        <App />
      </ErrorBoundary>
    </I18nProvider>
  </StrictMode>,
)
