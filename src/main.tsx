import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/anek-latin/wdth.css'
import '@fontsource-variable/anek-gujarati/wght.css'
import './styles.css'
import App from './App.tsx'
import { Crash } from './components/Notices'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Crash><App /></Crash>
    </BrowserRouter>
  </StrictMode>,
)
