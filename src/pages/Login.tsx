import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api, apiBase } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { BrandMark } from '../components/brand/BrandMark.jsx';
import { BrandIcon } from '../components/brand/BrandIcon.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Field, PasswordField } from '../components/ui/Field.jsx';
import { AlertCircle } from 'lucide-react';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const initial = (location.state as { email?: string } | null)?.email || '';
  const { refresh } = useAuth();
  const toast = useToast();

  const [identifier, setIdentifier] = useState<string>(initial);
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [busy, setBusy] = useState<boolean>(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const googleError = params.get('google_error');
    if (googleError) {
      setError(decodeURIComponent(googleError));
      window.history.replaceState({}, '', location.pathname);
    }
  }, [location.search, location.pathname]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = await api.post<{ email: string; userId: string }>('/auth/sign-in', { email: identifier, password });
      navigate('/verify', { state: data });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed');
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth-card">
        <section className="auth-form">
          <button className="back-link" onClick={() => navigate('/')}>← Back to home</button>
          <div className="auth-inner">
            <BrandMark />
            <h1 style={{ marginTop: 18 }}>Welcome back</h1>
            <p className="subhead">Sign in to see your money clearly.</p>
            <button className="google-btn" onClick={() => (window.location.href = `${apiBase}/google/login`)} type="button">
              <span className="g">G</span> Continue with Google
            </button>
            <div className="divider-or">or with email</div>
            <form onSubmit={submit}>
              <Field
                label="Email or username"
                placeholder="you@example.com"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
              <PasswordField
                label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                required
              />
              {error && (
                <div className="form-error"><AlertCircle size={14} /> {error}</div>
              )}
              <Button type="submit" full disabled={busy || !identifier || !password}>
                {busy ? 'Checking…' : 'Log in'}
              </Button>
            </form>
            <p className="switch-line">
              New here? <button onClick={() => navigate('/signup')}>Create an account</button>
            </p>
          </div>
        </section>
        <aside className="auth-art">
          <div>
            <h2>Welcome back to clarity.</h2>
            <p style={{ marginTop: 10, fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>Your subscriptions, one quiet view.</p>
          </div>
          <div className="art-grid">
            {ART_TILES.map(t => (
              <div className="art-tile" key={t.name}>
                <BrandIcon name={t.name} category={t.category} size={26} rounded={6} colored />
                <span>{t.name}</span>
              </div>
            ))}
          </div>
          <p className="art-foot">Encrypted at rest · We never sell your data</p>
        </aside>
      </div>
    </div>
  );
}

const ART_TILES = [
  { name: 'Spotify', category: 'entertainment' },
  { name: 'Notion',  category: 'productivity' },
  { name: 'Figma',   category: 'productivity' },
  { name: 'Netflix', category: 'entertainment' },
  { name: 'GitHub',  category: 'productivity' },
  { name: 'LinkedIn', category: 'productivity' },
];
