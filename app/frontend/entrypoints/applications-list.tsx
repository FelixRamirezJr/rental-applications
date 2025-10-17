import ReactDOM from 'react-dom/client'
import { StrictMode } from 'react'
import AppList from '../AppList'

const rootElement = document.getElementById('applications-list-root')
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <StrictMode>
      <AppList />
    </StrictMode>
  )
}

