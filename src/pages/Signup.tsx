import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, apiBase } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { BrandMark } from '../components/brand/BrandMark.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Field, PasswordField } from '../components/ui/Field.jsx';
import { BrandIcon } from '../components/brand/BrandIcon.jsx';
import { AlertCircle, Upload } from 'lucide-react';

const ART_TILES = [
  { name: 'Figma',   category: 'productivity' },
  { name: 'GitHub',  category: 'productivity' },
  { name: 'LinkedIn', category: 'productivity' },
  { name: 'Spotify', category: 'entertainment' },
  { name: 'Notion',  category: 'productivity' },
  { name: 'Netflix', category: 'entertainment' },
];

interface FormState { name: string; username: string; email: string; password: string }

export function SignupPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState<FormState>({ name: '', username: '', email: '', password: '' });
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string>('');
  const [busy, setBusy] = useState<boolean>(false);

  const update = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value });
  const valid = form.name.length > 0 && form.username.length > 0 && form.email.length > 0 && form.password.length >= 8;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('avatar', file);
      await api.post('/auth/sign-up', fd);
      toast.success('Account created — check your email for the code.');
      navigate('/login', { state: { email: form.email } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-up failed');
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
            <h1 style={{ marginTop: 18 }}>Create your account</h1>
            <p className="subhead">Sign up to join SubDub.</p>
            <button className="google-btn" onClick={() => (window.location.href = `${apiBase}/google/login`)} type="button">
              <span className="g">G</span> Continue with Google
            </button>
            <div className="divider-or">or with email</div>
            <form onSubmit={submit}>
              <div className="form-row">
                <Field label="Full name" value={form.name} onChange={update('name')} placeholder="Alex Morgan" required />
                <Field label="Username" value={form.username} onChange={update('username')} placeholder="alexmorgan" required />
              </div>
              <Field label="Email" type="email" value={form.email} onChange={update('email')} placeholder="you@example.com" required />
              <PasswordField label="Password" value={form.password} onChange={update('password')} placeholder="At least 8 characters" required />
              <label
                className="avatar-drop"
                style={{
                  height: 64, border: '1px dashed var(--line-strong)', borderRadius: 'var(--r-2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, color: 'var(--muted)',
                  cursor: 'pointer', fontSize: 12,
                }}
              >
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => setFile(e.target.files?.[0] || null)} />
                <Upload size={16} />
                <span>{file ? file.name : 'Add an avatar (optional)'}</span>
              </label>
              {error && <div className="form-error"><AlertCircle size={14} /> {error}</div>}
              <Button type="submit" full disabled={busy || !valid}>
                {busy ? 'Creating…' : 'Create your account'}
              </Button>
              <p className="legal">By signing up, you agree to our <button type="button">Terms</button> &amp; <button type="button">Privacy Policy</button>.</p>
            </form>
            <p className="switch-line">
              Have an account? <button onClick={() => navigate('/login')}>Log in</button>
            </p>
          </div>
        </section>
        <aside className="auth-art">
          <div>
            <h2>Your money, mapped.</h2>
            <p style={{ marginTop: 10, fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>Add your first subscription in under 30 seconds.</p>
          </div>
          <div className="art-grid">
            {ART_TILES.map(t => (
              <div className="art-tile" key={t.name}>
                <BrandIcon name={t.name} category={t.category} size={26} rounded={6} colored />
                <span>{t.name}</span>
              </div>
            ))}
          </div>
          <p className="art-foot">Free forever · No credit card needed</p>
        </aside>
      </div>
    </div>
  );
}
