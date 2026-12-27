import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import './index.css'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// The production build is prerendered, so attach to that HTML. In dev the root is empty.
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
