import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import '@fontsource/roboto-condensed/latin-400.css'
import '@fontsource/roboto-condensed/latin-500.css'
import '@fontsource/roboto-condensed/latin-700.css'
import './index.css'
import App from './App.tsx'

// HashRouter: le URL funzionano su GitHub Pages senza configurazione del server.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
