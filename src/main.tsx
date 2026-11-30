import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import AdminApp from './AdminApp.tsx'
import EnquiryPage from './EnquiryPage.tsx'

const pathname = window.location.pathname.replace(/\/+$/, '') || '/'
const RootApp = pathname.startsWith('/admin') ? AdminApp : pathname === '/enquiry' ? EnquiryPage : App
if (RootApp === App) window.history.scrollRestoration = 'manual'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootApp />
  </StrictMode>,
)
