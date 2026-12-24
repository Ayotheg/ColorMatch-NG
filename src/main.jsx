import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import posthog from 'posthog-js'
import './index.css'
import App from './App.jsx'

const posthogToken = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN?.trim()
const posthogHost = import.meta.env.VITE_POSTHOG_HOST?.trim()

if (posthogToken && posthogHost) {
  posthog.init(posthogToken, {
    api_host: posthogHost,
    defaults: '2026-08-30',
    // Error tracking: report uncaught errors and unhandled promise rejections
    capture_exceptions: true,
    // Lets /api functions attribute their events to the same person and session
    tracing_headers: [window.location.hostname],
    // PostHog Logs: only posthog.logger calls are sent, not console output
    logs: {
      serviceName: 'colormatch-web',
      environment: import.meta.env.MODE,
    },
  })
} else if (import.meta.env.DEV) {
  const missing = posthogToken ? 'VITE_POSTHOG_HOST' : 'VITE_POSTHOG_PROJECT_TOKEN'
  console.error(
    new Error(
      `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`,
    ),
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
