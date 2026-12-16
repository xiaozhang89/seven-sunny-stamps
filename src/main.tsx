import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/fraunces/latin-500-italic.css'
import '@fontsource/fraunces/latin-400-italic.css'
import '@fontsource/caveat/latin-600.css'
import './styles/fonts-zh.css'
import './styles/global.css'
import './styles/scenes.css'
import './styles/letter.css'
import './styles/book.css'
import './styles/weather.css'
import App from './App'
import './styles/finishing.css'
import { prefersReducedMotion } from './utils/device'

if (prefersReducedMotion()) document.documentElement.classList.add('reduced')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
