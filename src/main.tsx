import { BrowserRouter } from 'react-router-dom';
import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { SubscriptionsProvider } from './context/SubscriptionsContext.jsx';
import { ScanProvider } from './context/ScanContext.jsx';
import { PaymentProvider } from './context/PaymentContext.jsx';
import './styles/index.css';

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Root element not found');

createRoot(rootEl).render(
  <BrowserRouter>
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <SubscriptionsProvider>
            <ScanProvider>
              <PaymentProvider>
                <App />
              </PaymentProvider>
            </ScanProvider>
          </SubscriptionsProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  </BrowserRouter>,
);
