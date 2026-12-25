import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts.css'
import './index.css'
import App from './App.tsx'
import { preloadPage } from './routes'

// The opening screen is up until the page's own code is here, so the first render shows the whole page at once.
const start = () =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )

// If that code can't be fetched, go to the home page, which needs nothing extra.
preloadPage(window.location.pathname).then(start, () => window.location.replace('/'))
