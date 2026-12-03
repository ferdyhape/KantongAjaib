import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import '@/styles/index.css'
import '@/i18n'
import App from './App.tsx'
import KeyboardMock, { mockKeyboardEnabled } from '@/components/KeyboardMock.tsx'

const queryClient = new QueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
    {import.meta.env.DEV && mockKeyboardEnabled() && <KeyboardMock />}
  </StrictMode>,
)