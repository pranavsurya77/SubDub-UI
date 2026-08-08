import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Shield, Mail, Bell, Trash2, LogOut, Palette, CreditCard, Plus, X, AlertCircle, Edit3, Check } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Field, PasswordField } from '../components/ui/Field.jsx';
import { Avatar } from '../components/ui/Avatar.jsx';
import { ThemeSwitch } from '../components/layout/ThemeSwitch.jsx';
import { GmailPanel } from '../components/dashboard/GmailPanel.jsx';
import { BrandIcon } from '../components/brand/BrandIcon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { usePaymentMethods } from '../context/PaymentContext.jsx';
import { api } from '../lib/api.js';
import { CURRENCIES, maskPaymentDetail, maskCardholder } from '../lib/format.js';
import { BRAND_OPTIONS } from '../components/ui/PaymentMethodPicker.jsx';
import type { PaymentMethod, PaymentMethodType } from '../context/PaymentContext.jsx';
import type { Currency } from '../lib/types.js';
import type { User as UserRecord } from '../lib/types.js';

const TABS = [
  { id: 'profile',       label: 'Profile',       icon: User },
  { id: 'reminders',     label: 'Reminders',     icon: Bell },
  { id: 'security',      label: 'Security',      icon: Shield },
  { id: 'payments',      label: 'Payment methods', icon: CreditCard },
  { id: 'email',         label: 'Gmail & import', icon: Mail },
  { id: 'appearance',    label: 'Appearance',    icon: Palette },
] as const;

type TabId = typeof TABS[number]['id'];

type NotifState = {
  days7: boolean;
  days5: boolean;
  days2: boolean;
  days1: boolean;
  weeklyDigest: boolean;
  customDays: number[];
};

export function SettingsPage() {
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuth();
  const toast = useToast();
  const pm = usePaymentMethods();

  const [tab, setTab] = useState<TabId>('profile');
  const [form, setForm] = useState({
    name: user?.name || '',
    username: user?.username || '',
    email: user?.email || '',
    defaultCurrency: (user?.defaultCurrency || 'USD') as Currency,
  });
  const [pwForm, setPwForm] = useState({ current: '', next: '' });
  const [busy, setBusy] = useState<boolean>(false);
  const [notif, setNotif] = useState({
    days7: user?.preferences?.reminders?.days7 ?? true,
    days5: user?.preferences?.reminders?.days5 ?? true,
    days2: user?.preferences?.reminders?.days2 ?? true,
    days1: user?.preferences?.reminders?.days1 ?? true,
    weeklyDigest: user?.preferences?.reminders?.weeklyDigest ?? false,
    customDays: user?.preferences?.reminders?.customDays ?? [],
  });
  const [additionalEmails, setAdditionalEmails] = useState<string[]>(user?.additionalReminderEmails || []);
  const [newEmail, setNewEmail] = useState<string>('');

  const onNavigate = (id: string) => navigate(`/${id}`);

  const saveProfile = async () => {
    setBusy(true);
    try {
      const data = await api.put<typeof form>('/users/me', form);
      updateUser(data);
      toast.success('Profile updated');
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Update failed');
    } finally { setBusy(false); }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.put('/users/me/password', { oldPassword: pwForm.current, newPassword: pwForm.next });
      toast.success('Password changed');
      setPwForm({ current: '', next: '' });
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Password change failed');
    } finally { setBusy(false); }
  };

  const saveNotif = async () => {
    setBusy(true);
    try {
      await api.put('/users/me', {
        preferences: { reminders: notif },
        additionalReminderEmails: additionalEmails,
      });
      updateUser({ additionalReminderEmails: additionalEmails });
      toast.success('Reminder preferences updated');
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Update failed');
    } finally { setBusy(false); }
  };

  const addEmail = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      toast.danger('Enter a valid email');
      return;
    }
    if (additionalEmails.includes(newEmail)) {
      toast.info('Already added');
      return;
    }
    setAdditionalEmails([...additionalEmails, newEmail]);
    setNewEmail('');
  };
  const removeEmail = (email: string) => setAdditionalEmails(additionalEmails.filter((e: string) => e !== email));

  const avatarRef = useRef<HTMLInputElement>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);

  const changeAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAvatarBusy(true);
    try {
      const fd = new FormData();
      fd.append('avatar', file);
      const data = await api.put<Partial<UserRecord>>('/users/me/avatar', fd);
      updateUser(data);
      toast.success('Avatar updated');
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Failed to update avatar');
    } finally {
      setAvatarBusy(false);
    }
  };

  const deleteAccount = async () => {
    if (!window.confirm('Delete your account? This permanently removes your account, subscriptions, and connected data.')) return;
    try {
      await api.del('/users/me');
      await logout();
      navigate('/');
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Failed to delete account');
    }
  };

  const toggleCustomDay = (n: number) => {
    setNotif(prev => {
      const days = prev.customDays.includes(n)
        ? prev.customDays.filter(d => d !== n)
        : [...prev.customDays, n].sort((a, b) => b - a);
      return { ...prev, customDays: days };
    });
  };

  return (
    <AppShell user={user} active="settings" onNavigate={onNavigate} onLogout={() => { logout(); navigate('/'); }}>
      <div className="topbar" style={{ marginBottom: 20 }}>
        <div className="title-block">
          <div className="kicker">Your account</div>
          <h1>Settings</h1>
          <p>Keep your SubDub profile, security and preferences in order.</p>
        </div>
      </div>

      <div className="settings">
        <aside className="tabs">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </aside>

        <div className="panel">
          {tab === 'profile' && (
            <>
              <div className="panel-section">
                <div className="row">
                  <Avatar user={{ ...user, name: form.name, username: form.username }} size="lg" />
                  <div className="meta">
                    <b>{form.name || 'You'}</b>
                    <small>@{form.username || 'user'} · {form.email || 'no email'}</small>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => avatarRef.current?.click()} disabled={avatarBusy}>
                    {avatarBusy ? 'Uploading…' : 'Change avatar'}
                  </Button>
                  <input ref={avatarRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={changeAvatar} />
                </div>
              </div>

              <div className="panel-section">
                <h2>Profile details</h2>
                <div className="form-two" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <Field label="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  <Field label="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
                </div>
                <Field label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button onClick={saveProfile} disabled={busy}>Save changes</Button>
                </div>
              </div>

              <div className="panel-section">
                <h2>Default currency</h2>
                <p className="muted" style={{ fontSize: 13 }}>Used as the default when adding a new subscription. You can override per subscription.</p>
                <Field
                  label="Currency"
                  as="select"
                  value={form.defaultCurrency}
                  onChange={(e) => setForm({ ...form, defaultCurrency: e.target.value as Currency })}
                  options={CURRENCIES.map(c => ({ value: c, label: c }))}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button onClick={saveProfile} disabled={busy}>Save currency</Button>
                </div>
              </div>

              <div className="panel-section" style={{ borderColor: 'color-mix(in oklch, var(--danger) 20%, var(--line))' }}>
                <div className="row">
                  <div className="meta">
                    <b style={{ color: 'var(--danger)' }}>Delete account</b>
                    <small>Permanently remove your account, subscriptions, and connected data.</small>
                  </div>
                  <Button variant="danger" size="sm" onClick={deleteAccount}>
                    <Trash2 size={14} /> Delete account
                  </Button>
                </div>
              </div>
            </>
          )}

          {tab === 'security' && (
            <div className="panel-section">
              <h2>Password</h2>
              <p className="muted" style={{ fontSize: 13 }}>Use at least 8 characters.</p>
              <form onSubmit={changePassword} style={{ display: 'grid', gap: 14 }}>
                <PasswordField label="Current password" value={pwForm.current} onChange={(e) => setPwForm({ ...pwForm, current: e.target.value })} required />
                <PasswordField label="New password" value={pwForm.next} onChange={(e) => setPwForm({ ...pwForm, next: e.target.value })} required />
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button type="submit" disabled={busy || !pwForm.current || pwForm.next.length < 8}>Change password</Button>
                </div>
              </form>
            </div>
          )}

          {tab === 'reminders' && (
            <RemindersTab
              notif={notif}
              setNotif={setNotif}
              additionalEmails={additionalEmails}
              newEmail={newEmail}
              setNewEmail={setNewEmail}
              addEmail={addEmail}
              removeEmail={removeEmail}
              saveNotif={saveNotif}
              busy={busy}
              toggleCustomDay={toggleCustomDay}
            />
          )}

          {tab === 'payments' && <PaymentMethodsTab />}

          {tab === 'email' && <GmailPanel />}

          {tab === 'appearance' && (
            <>
              <div className="panel-section">
                <h2>Theme</h2>
                <p className="muted" style={{ fontSize: 13 }}>Light or dark — your eyes, your call. Your choice is saved per device.</p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <b>Mode</b>
                    <small className="muted" style={{ display: 'block', fontSize: 12 }}>Switch between light and dark.</small>
                  </div>
                  <ThemeSwitch />
                </div>
              </div>
              <div className="panel-section" style={{ borderColor: 'color-mix(in oklch, var(--danger) 20%, var(--line))' }}>
                <div className="row">
                  <div className="meta">
                    <b>Sign out</b>
                    <small>Sign out of this device. You'll need to sign in again next time.</small>
                  </div>
                  <Button variant="danger" size="sm" onClick={() => logout()}>
                    <LogOut size={14} /> Sign out
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </AppShell>
  );
}

function RemindersTab({ notif, setNotif, additionalEmails, newEmail, setNewEmail, addEmail, removeEmail, saveNotif, busy, toggleCustomDay }: {
  notif: NotifState;
  setNotif: React.Dispatch<React.SetStateAction<NotifState>>;
  additionalEmails: string[];
  newEmail: string;
  setNewEmail: (v: string) => void;
  addEmail: () => void;
  removeEmail: (e: string) => void;
  saveNotif: () => void;
  busy: boolean;
  toggleCustomDay: (n: number) => void;
}) {
  const presets = [30, 21, 14, 10, 7, 5, 3, 2, 1];
  return (
    <>
      <div className="panel-section">
        <h2>Send reminders to</h2>
        <p className="muted" style={{ fontSize: 13 }}>We’ll always email your primary account. Add more recipients to forward reminders to a partner or shared inbox.</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {additionalEmails.length === 0 && (
            <span className="muted" style={{ fontSize: 12 }}>No additional recipients yet.</span>
          )}
          {additionalEmails.map(e => (
            <span key={e} className="chip" style={{ paddingRight: 6 }}>
              {e}
              <button type="button" onClick={() => removeEmail(e)} aria-label={`Remove ${e}`} style={{ display: 'inline-grid', placeItems: 'center', width: 18, height: 18, borderRadius: 99, background: 'transparent', color: 'inherit' }}>
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="email"
            placeholder="someone@example.com"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addEmail(); } }}
            style={{ flex: 1 }}
          />
          <Button type="button" variant="secondary" onClick={addEmail}>
            <Plus size={14} /> Add
          </Button>
        </div>
      </div>

      <div className="panel-section">
        <h2>Reminder days</h2>
        <p className="muted" style={{ fontSize: 13 }}>Choose when you want to be reminded before a subscription renews. You can also pick your own custom days.</p>
        {[
          { key: 'days7', label: '7 days before', text: 'A gentle heads-up to plan ahead.' },
          { key: 'days5', label: '5 days before', text: 'A second reminder in case the first slipped by.' },
          { key: 'days2', label: '2 days before', text: 'Last chance to cancel if you need to.' },
          { key: 'days1', label: '1 day before', text: 'The night before — final reminder.' },
        ].map(item => (
          <div className="row" key={item.key}>
            <div className="meta">
              <b>{item.label}</b>
              <small>{item.text}</small>
            </div>
            <Toggle
              checked={notif[item.key as 'days7' | 'days5' | 'days2' | 'days1']}
              onChange={(v) => setNotif({ ...notif, [item.key]: v })}
            />
          </div>
        ))}
        <div style={{ borderTop: '1px solid var(--line)', paddingTop: 16 }}>
          <b>Custom days</b>
          <small className="muted" style={{ display: 'block', fontSize: 12, marginTop: 2 }}>Tap a day to add or remove it. Days are whole numbers between 1 and 60.</small>
          <div className="custom-days">
            {presets.map(d => (
              <button
                key={d}
                type="button"
                className={`day-toggle ${notif.customDays.includes(d) ? 'active' : ''}`}
                onClick={() => toggleCustomDay(d)}
              >
                {d}d
              </button>
            ))}
          </div>
        </div>
        <div className="row" style={{ borderTop: '1px solid var(--line)', paddingTop: 16 }}>
          <div className="meta">
            <b>Weekly digest</b>
            <small>A Monday morning summary of what's renewing in the next 7 days.</small>
          </div>
          <Toggle checked={notif.weeklyDigest} onChange={(v) => setNotif({ ...notif, weeklyDigest: v })} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button onClick={saveNotif} disabled={busy}>Save preferences</Button>
        </div>
      </div>
    </>
  );
}

function PaymentMethodsTab() {
  const { methods, loading, verified, add, update, remove, requestOTP, verifyOTP } = usePaymentMethods();
  const toast = useToast();
  const [editing, setEditing] = useState<PaymentMethod | null>(null);
  const [showAdd, setShowAdd] = useState<boolean>(false);
  const [otpStep, setOtpStep] = useState<boolean>(!verified);
  const [otp, setOtp] = useState<string>('');
  const [otpSent, setOtpSent] = useState<boolean>(false);
  const [busy, setBusy] = useState<boolean>(false);

  const requestCode = async () => {
    setBusy(true);
    try {
      await requestOTP();
      setOtpSent(true);
      toast.info('Code sent to your email.');
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Failed to send OTP');
    } finally { setBusy(false); }
  };
  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await verifyOTP(otp);
      setOtpStep(false);
      setOtp('');
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'OTP verification failed');
    } finally { setBusy(false); }
  };

  const onDelete = async (m: PaymentMethod) => {
    if (!confirm(`Delete ${m.label}?`)) return;
    try {
      await remove(m._id);
      toast.success('Payment method removed');
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Failed to delete');
    }
  };

  return (
    <div className="panel-section">
      <div className="row" style={{ marginBottom: 4 }}>
        <div className="meta">
          <h2 style={{ margin: 0 }}>Payment methods</h2>
          <small>{methods.length} saved · Last verified {verified ? 'this session' : '—'}</small>
        </div>
        {!otpStep && (
          <Button onClick={() => setShowAdd(true)}>
            <Plus size={14} /> Add payment method
          </Button>
        )}
      </div>
      {!otpStep && (
        <p className="muted" style={{ fontSize: 12 }}>
          You can add or edit payment methods without re-verifying until you sign out.
        </p>
      )}

      {otpStep && (
        <div className="pm-verify">
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <div className="iconbox" style={{ background: 'color-mix(in oklch, var(--brand-500) 14%, transparent)', color: 'var(--brand-600)' }}>
              <Shield size={16} />
            </div>
            <div className="meta" style={{ flex: 1 }}>
              <b>Verify it’s you to manage payment methods</b>
              <small>For your security, we need a 6-digit code sent to your email. Asked once per session.</small>
            </div>
          </div>
          <form onSubmit={verify} style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="6-digit code"
              inputMode="numeric"
              maxLength={6}
              style={{ flex: 1, fontFamily: 'var(--font-mono)', letterSpacing: '0.18em', textAlign: 'center' }}
            />
            <Button type="button" variant="secondary" onClick={requestCode} disabled={busy}>
              {otpSent ? 'Resend' : 'Send code'}
            </Button>
            <Button type="submit" variant="primary" disabled={busy || otp.length !== 6}>
              <Check size={14} /> Verify
            </Button>
          </form>
        </div>
      )}

      {!otpStep && (
        <div className="pm-list">
          {loading && <div className="skeleton" style={{ height: 100 }} />}
          {!loading && methods.length === 0 && (
            <div className="empty" style={{ padding: 40 }}>
              <div className="empty-icon"><CreditCard size={20} /></div>
              <h2>No payment methods yet</h2>
              <p>Add a card, UPI, PayPal, or bank to use on your subscriptions.</p>
              <Button variant="primary" onClick={() => setShowAdd(true)}><Plus size={14} /> Add your first method</Button>
            </div>
          )}
          {methods.map(m => (
            <div className="pm-card" key={m._id}>
              <PaymentMethodCardArt method={m} />
              <div className="pm-card-meta">
                <b>{m.label}</b>
                <small>{maskCardholder(m.holderName)}{m.last4 ? ` · •••• ${m.last4}` : m.upiId ? ` · ${m.upiId}` : ''}</small>
                {m.expiry && <small className="muted">Expires {m.expiry}</small>}
              </div>
              <div className="pm-card-actions">
                {m.isDefault ? <span className="chip brand">Default</span> : (
                  <button className="btn ghost size-sm" onClick={() => update(m._id, { isDefault: true })}>Make default</button>
                )}
                <button className="btn ghost icon size-sm" onClick={() => setEditing(m)} aria-label="Edit">
                  <Edit3 size={14} />
                </button>
                <button className="btn ghost icon size-sm" onClick={() => onDelete(m)} aria-label="Delete" style={{ color: 'var(--danger)' }}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {(showAdd || editing) && !otpStep && (
        <PaymentMethodDialog
          method={editing}
          onClose={() => { setShowAdd(false); setEditing(null); }}
          onSaved={() => { setShowAdd(false); setEditing(null); }}
          add={add}
          update={update}
          toast={toast}
        />
      )}
    </div>
  );
}

function PaymentMethodCardArt({ method }: { method: PaymentMethod }) {
  const brand = (method.brand || 'other').toLowerCase();
  const tint = getCardColor(brand);

  return (
    <div className={`pm-card-art brand-${brand}`} style={{ background: tint }}>
      <div className="pm-card-shine" />

      <div className="pm-card-top">
        <div className="pm-card-chip-group">
          <div className="emv-chip">
            <div className="emv-lines" />
          </div>
          <svg className="contactless-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M8.5 14.5A4.5 4.5 0 0 0 12 11" strokeLinecap="round" />
            <path d="M6 17a8 8 0 0 0 8-8" strokeLinecap="round" />
            <path d="M3.5 19.5a11.5 11.5 0 0 0 12-12" strokeLinecap="round" />
          </svg>
        </div>
        <span className="pm-card-type">
          {method.type === 'credit' ? 'CREDIT' : method.type === 'debit' ? 'DEBIT' : method.type.toUpperCase()}
        </span>
      </div>

      <div className="pm-card-number">
        {method.type === 'upi'
          ? (method.upiId || '—')
          : method.type === 'paypal' || method.type === 'crypto'
            ? method.label
            : `••••  ••••  ••••  ${method.last4 || '4242'}`}
      </div>

      <div className="pm-card-bottom">
        <div className="pm-card-holder">
          <small>CARDHOLDER</small>
          <b>{maskCardholder(method.holderName) || 'VALUED CUSTOMER'}</b>
        </div>
        {method.expiry && (
          <div className="pm-card-expiry">
            <small>EXPIRES</small>
            <b>{method.expiry}</b>
          </div>
        )}
        <div className="pm-card-logo">
          {brand === 'mastercard' ? (
            <div className="mastercard-logo" title="Mastercard">
              <span className="mc-circle mc-red" />
              <span className="mc-circle mc-yellow" />
            </div>
          ) : brand === 'visa' ? (
            <div className="visa-logo" title="Visa">
              <span>VISA</span>
            </div>
          ) : brand === 'amex' ? (
            <div className="amex-logo" title="American Express">
              <span>AMEX</span>
            </div>
          ) : brand === 'rupay' ? (
            <div className="rupay-logo" title="RuPay">
              <span>RuPay</span>
            </div>
          ) : (
            <BrandIcon name={method.brand} category="other" size={28} rounded={6} colored dark />
          )}
        </div>
      </div>
    </div>
  );
}

function PaymentMethodDialog({ method, onClose, onSaved, add, update, toast }: {
  method: PaymentMethod | null;
  onClose: () => void;
  onSaved: () => void;
  add: (m: Omit<PaymentMethod, '_id' | 'createdAt'>) => Promise<PaymentMethod>;
  update: (id: string, patch: Partial<PaymentMethod>) => Promise<PaymentMethod>;
  toast: { success: (m: string) => void; danger: (m: string) => void };
}) {
  const [form, setForm] = useState({
    type: (method?.type || 'credit') as PaymentMethodType,
    brand: method?.brand || 'visa',
    label: method?.label || 'Personal Visa',
    last4: method?.last4 || '',
    holderName: method?.holderName || '',
    expiry: method?.expiry || '',
    upiId: method?.upiId || '',
    isDefault: method?.isDefault || false,
  });
  const [busy, setBusy] = useState(false);
  const brandInfo = BRAND_OPTIONS.find(b => b.value === form.brand);

  const set = <K extends keyof typeof form>(key: K) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [key]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.label) { toast.danger('Give this method a label'); return; }
    setBusy(true);
    try {
      const payload: Omit<PaymentMethod, '_id' | 'createdAt'> = {
        type: brandInfo?.type || 'other',
        label: form.label,
        brand: form.brand,
        last4: form.last4 ? form.last4.replace(/\D/g, '').slice(-4) : undefined,
        holderName: form.holderName || undefined,
        expiry: form.expiry || undefined,
        upiId: form.upiId || undefined,
        isDefault: form.isDefault,
      };
      if (method) await update(method._id, payload);
      else await add(payload);
      toast.success(method ? 'Payment method updated' : 'Payment method added');
      onSaved();
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Failed to save');
    } finally { setBusy(false); }
  };

  return (
    <div className="scrim" onClick={onClose}>
      <div className="pm-dialog rise-sm" onClick={(e) => e.stopPropagation()}>
        <div className="pm-dialog-head">
          <h2>{method ? 'Edit payment method' : 'Add payment method'}</h2>
          <button className="btn ghost icon size-sm" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>
        <form onSubmit={submit} className="pm-dialog-body">
          <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Field
              label="Brand"
              as="select"
              value={form.brand}
              onChange={(e) => {
                const b = BRAND_OPTIONS.find(x => x.value === e.target.value);
                setForm({ ...form, brand: e.target.value, type: b?.type || 'other' });
              }}
              options={BRAND_OPTIONS.map(b => ({ value: b.value, label: b.label }))}
            />
            <Field label="Label" value={form.label} onChange={set('label')} placeholder="e.g. Personal Visa" required />
          </div>
          {brandInfo?.type === 'upi' ? (
            <Field label="UPI ID" value={form.upiId} onChange={set('upiId')} placeholder="yourname@upi" />
          ) : (
            <>
              <Field label="Cardholder name" value={form.holderName} onChange={set('holderName')} placeholder="Asha Patel" />
              <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <Field
                  label="Card number"
                  value={form.last4 ? `•••• •••• •••• ${form.last4}` : ''}
                  onChange={(e) => setForm({ ...form, last4: e.target.value.replace(/\D/g, '').slice(-4) })}
                  placeholder="•••• •••• •••• 1234"
                  inputMode="numeric"
                />
                <Field label="Expiry" value={form.expiry} onChange={set('expiry')} placeholder="MM/YY" maxLength={5} />
              </div>
            </>
          )}
          <label className="row" style={{ gap: 8, fontSize: 13, color: 'var(--ink-soft)' }}>
            <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} style={{ width: 'auto' }} />
            Make this my default payment method
          </label>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
            <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={busy}>
              {method ? 'Save changes' : 'Add method'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function getCardColor(brand: string): string {
  const map: Record<string, string> = {
    visa: 'linear-gradient(135deg, #0b1a3e 0%, #1a1f71 50%, #081127 100%)',
    mastercard: 'linear-gradient(135deg, #141416 0%, #222227 50%, #0a0a0c 100%)',
    amex: 'linear-gradient(135deg, #2b3238 0%, #4f5b66 50%, #21262b 100%)',
    rupay: 'linear-gradient(135deg, #0a1c38 0%, #153366 55%, #e65100 100%)',
    paypal: 'linear-gradient(135deg, #001c64 0%, #003087 50%, #0079c1 100%)',
    applepay: 'linear-gradient(135deg, #1c1c1e 0%, #2c2c2e 100%)',
    googlepay: 'linear-gradient(135deg, #1a237e 0%, #283593 100%)',
    phonepe: 'linear-gradient(135deg, #4a148c 0%, #6a1b9a 100%)',
    gpay: 'linear-gradient(135deg, #0f9d58 0%, #0b8043 100%)',
    paytm: 'linear-gradient(135deg, #002e6e 0%, #00baef 100%)',
    upi: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%)',
    hdfc: 'linear-gradient(135deg, #004c8f 0%, #002952 100%)',
    icici: 'linear-gradient(135deg, #b71c1c 0%, #e65100 100%)',
    sbi: 'linear-gradient(135deg, #0277bd 0%, #01579b 100%)',
    axis: 'linear-gradient(135deg, #880e4f 0%, #4a0072 100%)',
    bitcoin: 'linear-gradient(135deg, #e65100 0%, #ff8f00 100%)',
    ethereum: 'linear-gradient(135deg, #303f9f 0%, #1a237e 100%)',
    other: 'linear-gradient(135deg, #263238 0%, #102027 100%)',
  };
  return map[brand.toLowerCase()] || map.other;
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      role="switch"
      aria-checked={checked}
      style={{
        width: 40,
        height: 22,
        borderRadius: 99,
        background: checked ? 'var(--ink)' : 'var(--surface-3)',
        position: 'relative',
        transition: 'background 200ms var(--ease)',
        border: '1px solid var(--line)',
        flexShrink: 0,
      }}
    >
      <span
        style={{
          position: 'absolute',
          width: 16,
          height: 16,
          borderRadius: 99,
          background: 'var(--bg)',
          top: 2,
          left: checked ? 20 : 2,
          transition: 'left 200ms var(--ease)',
        }}
      />
    </button>
  );
}
