import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { StudioRouter } from './site/StudioRouter.jsx'
import './styles.css'
import './site/site.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <StudioRouter />
    </BrowserRouter>
  </React.StrictMode>,
)
