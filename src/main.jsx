import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { LanguageProgressProvider } from './components/LanguageProgressContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LanguageProgressProvider>
      <App />
    </LanguageProgressProvider>
  </StrictMode>,
)
