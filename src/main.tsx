import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// Register our custom Service Worker for offline precaching and notification click routing
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const swUrl = new URL(
      import.meta.env.DEV ? './sw.ts' : './sw.js',
      document.baseURI,
    ).href;
    navigator.serviceWorker
      .register(swUrl, {
        type: import.meta.env.DEV ? 'module' : 'classic',
        scope: './',
      })
      .catch(() => {
        // Ignore registration errors in unsupported/private browsing contexts
      });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
