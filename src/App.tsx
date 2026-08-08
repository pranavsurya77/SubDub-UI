import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import type { ReactNode } from 'react';
import { LandingPage } from './pages/Landing.jsx';
import { LoginPage } from './pages/Login.jsx';
import { SignupPage } from './pages/Signup.jsx';
import { VerifyPage } from './pages/Verify.jsx';
import { OnboardingPage } from './pages/Onboarding.jsx';
import { DashboardPage } from './pages/Dashboard.jsx';
import { SubscriptionsPage } from './pages/Subscriptions.jsx';
import { RenewalsPage } from './pages/Renewals.jsx';
import { AnalyticsPage } from './pages/Analytics.jsx';
import { RemindersPage } from './pages/Reminders.jsx';
import { SubscriptionFormPage } from './pages/SubscriptionForm.jsx';
import { SettingsPage } from './pages/Settings.jsx';
import { AdminPage } from './pages/Admin.jsx';

const ROUTE_MAP: Record<string, string> = {
  landing: '/',
  login: '/login',
  signup: '/signup',
  verify: '/verify',
  onboarding: '/onboarding',
  dashboard: '/dashboard',
  subscriptions: '/subscriptions',
  renewals: '/renewals',
  analytics: '/analytics',
  reminders: '/reminders',
  add: '/add',
  edit: '/edit',
  settings: '/settings',
  users: '/users',
};

function useGo() {
  const navigate = useNavigate();
  return (route: string) => navigate(ROUTE_MAP[route] || '/');
}

function Protected({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: 'var(--muted)' }}>
        Loading…
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  return <>{children}</>;
}

export function App() {
  const go = useGo();
  return (
    <Routes>
      <Route path="/" element={<LandingPage go={go} />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/verify" element={<VerifyPage />} />
      <Route path="/onboarding" element={<Protected><OnboardingPage /></Protected>} />
      <Route path="/dashboard" element={<Protected><DashboardPage /></Protected>} />
      <Route path="/subscriptions" element={<Protected><SubscriptionsPage /></Protected>} />
      <Route path="/renewals" element={<Protected><RenewalsPage /></Protected>} />
      <Route path="/analytics" element={<Protected><AnalyticsPage /></Protected>} />
      <Route path="/reminders" element={<Protected><RemindersPage /></Protected>} />
      <Route path="/add" element={<Protected><SubscriptionFormPage /></Protected>} />
      <Route path="/edit" element={<Protected><SubscriptionFormPage /></Protected>} />
      <Route path="/settings" element={<Protected><SettingsPage /></Protected>} />
      <Route path="/users" element={<Protected><AdminPage /></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
