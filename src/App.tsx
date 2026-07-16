import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/700.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/700.css';
import './ui-elements/styles/globals.css';
import { ThemeProvider } from './app/theme/theme-provider';
import { ToastProvider } from './ui-elements';
import { createQueryClient } from './app/query-client';
import { router } from './app/routes';
import { LocaleProvider } from './app/i18n/locale-provider';

/** Root: provider stack (server-state + theme) wrapping the router. */
// eslint-disable-next-line react-refresh/only-export-components -- entry module: mounts the app, exports nothing
function App() {
  // Instantiate the QueryClient once for the app's lifetime.
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <LocaleProvider>
        <ThemeProvider>
          <ToastProvider>
            <RouterProvider router={router} />
          </ToastProvider>
        </ThemeProvider>
      </LocaleProvider>
    </QueryClientProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
