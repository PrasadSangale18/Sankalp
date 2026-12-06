import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ToastProvider } from './components/common/Toast'
import { ErrorBoundary } from './components/common/ErrorBoundary'
import { FocusTimerProvider } from './contexts/FocusTimerContext'

// Automatic LocalStorage and Service Worker Sanitizer on Boot
if (typeof window !== 'undefined') {
  // Purge any stale legacy service workers
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(regs => {
      regs.forEach(r => r.unregister());
    });
  }
  if ('caches' in window) {
    caches.keys().then(keys => {
      keys.forEach(k => caches.delete(k));
    });
  }

  // Scrub any legacy sensitive or disrespectful strings from localStorage
  try {
    const sensitiveRegex = /varicocele|urologist|ketoconazole|dandruff|weak eyesight|red veins|pushup|shampoo|haircut after body|overthinking body issues|calling yourself dumb|wine shop|petrol pump|buying 10 courses|ask family/i;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      const v = localStorage.getItem(k);
      if (v && sensitiveRegex.test(v)) {
        localStorage.removeItem(k);
      }
    }
  } catch (e) {
    console.warn('LocalStorage scrub notice:', e);
  }
}

// Register Service Worker with forced auto-update
import { registerSW } from 'virtual:pwa-register'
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
