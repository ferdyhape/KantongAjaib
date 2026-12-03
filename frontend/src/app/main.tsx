import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import '@/styles/index.css'
import '@/i18n'
import App from './App.tsx'
import ErrorBoundary from '@/features/system/ErrorBoundary.tsx'
import KeyboardMock, { mockKeyboardEnabled } from '@/components/KeyboardMock.tsx'

const queryClient = new QueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
    {import.meta.env.DEV && mockKeyboardEnabled() && <KeyboardMock />}
  </StrictMode>,
)