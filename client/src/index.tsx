import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';


import RoutesComponent from './app.tsx';
import AppProviders from './components/AppProviders';
import AppErrorFallback from './components/AppErrorFallback';
import './index.css';
import { createPortal } from 'react-dom';
import { Toaster } from '@client/src/components/ui/sonner';

const CLIENT_BASE_PATH = process.env.CLIENT_BASE_PATH || '/';

const MainApp = () => {
  return (
    <BrowserRouter basename={CLIENT_BASE_PATH}>
      <AppProviders>
        <ErrorBoundary
          fallbackRender={({ error, resetErrorBoundary }) => (
            <AppErrorFallback error={error} resetErrorBoundary={resetErrorBoundary} />
          )}
        >
          <RoutesComponent />
          {createPortal(<Toaster />, document.body)}
        </ErrorBoundary>
      </AppProviders>
    </BrowserRouter>
  );
};

createRoot(document.getElementById('root')!).render(<MainApp />);
