import '@/lib/errorReporter';
import { enableMapSet } from "immer";
enableMapSet();
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary';
import '@/index.css'
import { HomePage } from '@/pages/HomePage'
import { ReleaseDetailView } from '@/pages/ReleaseDetailView';
import { LiveBridgeView } from '@/pages/LiveBridgeView';
import { IntegrationsSettingsView } from '@/pages/IntegrationsSettingsView';
import { AuditReportsView } from '@/pages/AuditReportsView';
const router = createBrowserRouter([
  {
    path: "/",
    element: <HomePage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/release/:id",
    element: <ReleaseDetailView />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/bridge/:id",
    element: <LiveBridgeView />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/settings",
    element: <IntegrationsSettingsView />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/audit",
    element: <AuditReportsView />,
    errorElement: <RouteErrorBoundary />,
  },
]);
// Do not touch this code
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  </StrictMode>,
)