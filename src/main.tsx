import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ToastProvider } from './components/common/Toast'
import { ErrorBoundary } from './components/common/ErrorBoundary'

// Register Service Worker
import { registerSW } from 'virtual:pwa-register'
let updateSW: ((reloadPage?: boolean) => Promise<void>) | undefined
updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    updateSW?.(true)
  },
  onRegisteredSW(_swUrl, r) {
    if (r) {
      r.update()
    }
  }
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <ToastProvider>
        <App />
      </ToastProvider>
    </ErrorBoundary>
  </StrictMode>,
)
