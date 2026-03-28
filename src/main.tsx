import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

console.log("%c[ARCHITECT ALIVE] // Technical Wizard online. Sovereignty Protocol engaged.", "color: #000000; background: #FF003C; font-weight: bold; padding: 4px; border: 1px solid #E056FD;");

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
