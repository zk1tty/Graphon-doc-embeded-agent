import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@mcp-b/global'
import '@mcp-b/embedded-agent/web-component'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
