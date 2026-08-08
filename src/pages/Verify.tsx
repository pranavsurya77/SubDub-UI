import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Check, Inbox, AlertCircle } from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { BrandMark } from '../components/brand/BrandMark.jsx';
import { Button } from '../components/ui/Button.jsx';

interface VerifyState { email?: string; userId?: string }

export function VerifyPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const data = (location.state || {}) as VerifyState;
  const { refresh } = useAuth();
  const toast = useToast();

  const [code, setCode] = useState<string[]>(['', '', '', '', '', '']);
  const [error, setError] = useState<string>('');
  const [busy, setBusy] = useState<boolean>(false);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    inputs.current[0]?.focus();
  }, []);

  const setDigit = (index: number, value: string) => {
    const next = [...code];
    next[index] = value.replace(/\D/g, '').slice(-1);
    setCode(next);
    if (value && index < 5) inputs.current[index + 1]?.focus();
  };
  const onKey = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };
  const onPaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const text = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (!text) return;
    const next: string[] = text.split('');
    while (next.length < 6) next.push('');
    setCode(next);
    inputs.current[Math.min(text.length, 5)]?.focus();
  };

  const verify = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError('');
    if (code.join('').length !== 6) return;
    setBusy(true);
    try {
      await api.post('/auth/verify-otp', {
        email: data?.email,
        userId: data?.userId,
        otp: code.join(''),
      });
      await refresh();
      toast.success('Welcome back!');
      navigate('/onboarding');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed');
      setBusy(false);
    }
  };

  const resend = async () => {
    try {
      await api.post('/auth/resend-otp', { email: data?.email, userId: data?.userId });
      toast.info('Code re-sent to your inbox.');
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Failed to resend');
    }
  };

  return (
    <div className="otp-page">
      <div className="otp-card">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 18 }}>
          <BrandMark size="sm" />
        </div>
        <div className="check-mark"><Check size={24} /></div>
        <h1>Check your inbox to continue</h1>
        <p className="subhead">
          We sent a six-digit code to <b>{data?.email || 'your email'}</b>.
        </p>
        <form onSubmit={verify}>
          <div className="otp-inputs" onPaste={onPaste}>
            {code.map((digit, i) => (
              <input
                key={i}
                ref={(el) => { inputs.current[i] = el; }}
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                value={digit}
                onChange={(e) => setDigit(i, e.target.value)}
                onKeyDown={(e) => onKey(i, e)}
                aria-label={`Digit ${i + 1}`}
              />
            ))}
          </div>
          {error && (
            <div className="form-error" style={{ marginBottom: 12 }}>
              <AlertCircle size={14} /> {error}
            </div>
          )}
          <Button type="submit" full disabled={busy || code.join('').length !== 6}>
            {busy ? 'Verifying…' : 'Verify code'}
          </Button>
        </form>
        <div className="mail-buttons">
          <a href="https://mail.google.com" target="_blank" rel="noreferrer">
            <Inbox size={14} /> Open Gmail
          </a>
          <a href="https://outlook.live.com" target="_blank" rel="noreferrer">
            <Inbox size={14} /> Open Outlook
          </a>
        </div>
        <p className="resend">
          Didn't get the email? <button onClick={resend}>Send again</button>
        </p>
      </div>
    </div>
  );
}
