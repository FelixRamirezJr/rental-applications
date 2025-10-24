import ReactDOM from 'react-dom/client'
import { StrictMode } from 'react'
import AddressListApp from '../AddressListApp'

const rootElement = document.getElementById('addresses-list-root')
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <StrictMode>
      <AddressListApp />
    </StrictMode>
  )
}

