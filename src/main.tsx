import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

if (window.location.pathname.replace(/\/+$/, '') === '/reset') {
  localStorage.clear()
  window.location.replace('/')
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
