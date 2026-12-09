import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ToastProvider } from './components/common/Toast'
import { ErrorBoundary } from './components/common/ErrorBoundary'
import { FocusTimerProvider } from './contexts/FocusTimerContext'
import { registerSW } from 'virtual:pwa-register'

// Register Service Worker cleanly with Workbox auto-update and outdated-cache cleanup
const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    if (typeof updateSW === 'function') {
      updateSW(true);
    } else {
      window.location.reload();
    }
  },
  onRegisteredSW(_swUrl, r) {
    if (r) {
      r.update();
    }
  }
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <ToastProvider>
        <FocusTimerProvider>
          <App />
        </FocusTimerProvider>
      </ToastProvider>
    </ErrorBoundary>
  </StrictMode>,
)
