import ReactDOM from 'react-dom/client'
import { StrictMode } from 'react'
import App from '../App.tsx'

const rootElement = document.getElementById('root')
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
}

