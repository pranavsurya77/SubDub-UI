import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, Plus, Music, Tv, Dumbbell, BookOpen, Gamepad2, Briefcase, Lightbulb, MoreHorizontal, ChevronDown, Check, Search } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Field } from '../components/ui/Field.jsx';
import { PaymentMethodPicker, BRAND_OPTIONS } from '../components/ui/PaymentMethodPicker.jsx';
import { BrandIcon } from '../components/brand/BrandIcon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSubscriptions } from '../context/SubscriptionsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { api } from '../lib/api.js';
import { CATEGORY_LIST, FREQUENCY_LIST, POPULAR_TEMPLATES, categoryColor } from '../lib/brandLogos.js';
import { CURRENCIES, title } from '../lib/format.js';
import type { Category, Currency, Frequency } from '../lib/types.js';

const CATEGORY_ICON: Record<Category, typeof Music> = {
  entertainment: Music,
  productivity:  Briefcase,
  education:     BookOpen,
  gaming:        Gamepad2,
  sports:        Dumbbell,
  utilities:     Lightbulb,
  other:         MoreHorizontal,
};

interface EditSub { _id: string; name: string; price: number; currency: string; frequency: string; category: string; paymentMethod: string; plan?: string; status: string; startDate: string; renewalDate: string | null }

export function SubscriptionFormPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const editing = (location.state as { sub?: EditSub } | null)?.sub as EditSub | undefined;
  const { user, logout } = useAuth();
  const { add, update } = useSubscriptions();
  const toast = useToast();

  const [popular, setPopular] = useState<string>(editing?.name || '');
  const [popularOpen, setPopularOpen] = useState<boolean>(false);
  const [popularQuery, setPopularQuery] = useState<string>('');
  const popularRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState({
    name: editing?.name || '',
    price: editing?.price?.toString() || '',
    currency: (editing?.currency as Currency) || 'USD',
    frequency: (editing?.frequency as Frequency) || 'monthly',
    category: (editing?.category as Category) || 'entertainment',
    paymentMethod: editing?.paymentMethod || '',
    plan: editing?.plan || '',
    startDate: editing?.startDate ? editing.startDate.slice(0, 10) : new Date().toISOString().slice(0, 10),
    renewalDate: editing?.renewalDate ? editing.renewalDate.slice(0, 10) : '',
    status: (editing?.status as 'active' | 'cancelled' | 'expired') || 'active',
  });
  const [error, setError] = useState<string>('');
  const [busy, setBusy] = useState<boolean>(false);

  const set = <K extends keyof typeof form>(key: K) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [key]: e.target.value });

  const popularList = useMemo(() => POPULAR_TEMPLATES, []);
  const filteredPopular = useMemo(() => {
    const q = popularQuery.toLowerCase().trim();
    if (!q) return popularList;
    return popularList.filter(t => t.name.toLowerCase().includes(q) || t.category.includes(q));
  }, [popularList, popularQuery]);

  const applyTemplate = (name: string) => {
    const t = popularList.find(p => p.name === name);
    setPopular(name);
    setPopularOpen(false);
    if (t) {
      setForm({
        ...form,
        name: t.name,
        category: t.category,
        price: t.price.toString(),
        currency: t.currency as Currency,
        frequency: t.frequency as Frequency,
        plan: t.plans[0] || '',
      });
    } else {
      setForm({ ...form, name });
    }
  };

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (popularRef.current && !popularRef.current.contains(e.target as Node)) setPopularOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  useEffect(() => {
    if (!form.renewalDate && form.startDate) {
      const start = new Date(form.startDate);
      const days = { daily: 1, weekly: 7, monthly: 30, yearly: 365 }[form.frequency];
      if (days) {
        const d = new Date(start);
        d.setDate(d.getDate() + days);
        setForm(f => ({ ...f, renewalDate: d.toISOString().slice(0, 10) }));
      }
    }
  }, [form.frequency, form.startDate, form.renewalDate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const payload = { ...form, price: Number(form.price) };
      if (editing) {
        const data = await api.put<typeof payload>(`/subscriptions/${editing._id}`, payload);
        update(editing._id, data);
        toast.success('Subscription updated');
      } else {
        const data = await api.post<typeof payload>('/subscriptions', payload);
        add(data as never);
        toast.success('Subscription added');
      }
      navigate('/subscriptions');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
      setBusy(false);
    }
  };

  const onNavigate = (id: string) => navigate(`/${id}`);
  const planOptions = useMemo(() => {
    const t = popularList.find(p => p.name === popular);
    if (t && t.plans.length) return t.plans;
    return ['Basic', 'Standard', 'Premium', 'Family', 'Student', 'Individual', 'Pro', 'Business'];
  }, [popular, popularList]);

  return (
    <AppShell user={user} active="subscriptions" onNavigate={onNavigate} onLogout={() => { logout(); navigate('/'); }}>
      <div className="form-page">
        <button
          className="back-link"
          onClick={() => navigate('/subscriptions')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--muted)', fontSize: 12, marginBottom: 18 }}
        >
          <ChevronLeft size={14} /> Back to subscriptions
        </button>
        <div className="form-head">
          <p className="kicker">{editing ? 'Edit subscription' : 'New subscription'}</p>
          <h1>{editing ? 'Update the details.' : 'Add your next subscription.'}</h1>
          <p>Only the essentials. You can always change them later.</p>
        </div>

        <form onSubmit={submit}>
          {/* Popular services dropdown */}
          {!editing && (
            <div className="pm-picker" ref={popularRef} style={{ position: 'relative' }}>
              <label className="field">
                <span>Pick from popular services</span>
                <button
                  type="button"
                  className="pm-trigger"
                  onClick={() => setPopularOpen(!popularOpen)}
                >
                  {popular ? (
                    <div className="pm-row">
                      <BrandIcon name={popular} category={popularList.find(p => p.name === popular)?.category} size={28} rounded={7} colored />
                      <div className="pm-row-meta">
                        <div className="pm-row-label">{popular}</div>
                        <div className="pm-row-sub">{title(popularList.find(p => p.name === popular)?.category || 'other')} · ${popularList.find(p => p.name === popular)?.price ?? 0}/mo</div>
                      </div>
                    </div>
                  ) : (
                    <span className="pm-placeholder"><Search size={16} /> Search 40+ popular services</span>
                  )}
                  <ChevronDown size={14} style={{ color: 'var(--muted)' }} />
                </button>
              </label>
              {popularOpen && (
                <div className="pm-menu rise-sm" style={{ width: '100%', top: 'calc(100% - 4px)' }}>
                  <div className="pm-search">
                    <Search size={14} />
                    <input
                      autoFocus
                      value={popularQuery}
                      onChange={(e) => setPopularQuery(e.target.value)}
                      placeholder="Search services…"
                    />
                  </div>
                  <div className="pm-section-label">{filteredPopular.length} result{filteredPopular.length === 1 ? '' : 's'}</div>
                  <div className="pm-scroll">
                    {filteredPopular.map(t => (
                      <button
                        type="button"
                        key={t.name}
                        className={`pm-option ${popular === t.name ? 'active' : ''}`}
                        onClick={() => applyTemplate(t.name)}
                      >
                        <BrandIcon name={t.name} category={t.category} size={26} rounded={6} colored />
                        <div className="pm-row-meta">
                          <div className="pm-row-label">{t.name}</div>
                          <div className="pm-row-sub">{title(t.category)} · ${t.price}/{t.frequency.slice(0, 2)}</div>
                        </div>
                        {popular === t.name && <Check size={14} />}
                      </button>
                    ))}
                    {filteredPopular.length === 0 && (
                      <div className="pm-empty">No services match. Type the name manually below.</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <Field
            label="Subscription name"
            value={form.name}
            onChange={(e) => { set('name')(e); setPopular(''); }}
            placeholder="e.g. Netflix"
            required
          />

          <div className="row-2">
            <Field
              label="Type of plan"
              as="select"
              value={form.plan || '__default'}
              onChange={(e) => setForm({ ...form, plan: e.target.value === '__default' ? '' : e.target.value })}
              options={[{ value: '__default', label: 'Select plan…' }, ...planOptions.map(p => ({ value: p, label: p }))]}
              hint="Most services offer a few tiers."
            />
            <Field
              label="Billing frequency"
              as="select"
              value={form.frequency}
              onChange={set('frequency')}
              options={FREQUENCY_LIST.map(f => ({ value: f.id, label: f.label }))}
            />
          </div>

          <div className="row-3">
            <Field
              label="Price"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={set('price')}
              placeholder="0.00"
              required
            />
            <Field
              label="Currency"
              as="select"
              value={form.currency}
              onChange={set('currency')}
              options={CURRENCIES.map(c => ({ value: c, label: c }))}
            />
            <Field
              label="Start date"
              type="date"
              value={form.startDate}
              onChange={set('startDate')}
              required
            />
          </div>

          <Field
            label="Next renewal date"
            type="date"
            value={form.renewalDate}
            onChange={set('renewalDate')}
            hint="Leave blank to auto-calculate"
          />

          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink)', marginBottom: 8 }}>Category</div>
            <div className="category-picker">
              {CATEGORY_LIST.map(cat => {
                const Icon = CATEGORY_ICON[cat.id];
                return (
                  <button
                    type="button"
                    key={cat.id}
                    className={form.category === cat.id ? 'active' : ''}
                    onClick={() => setForm({ ...form, category: cat.id })}
                    style={form.category === cat.id ? { borderColor: categoryColor(cat.id), background: `${categoryColor(cat.id)}1a`, color: categoryColor(cat.id) } : {}}
                  >
                    <Icon size={16} />
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="field">
            <span>Payment method</span>
            <PaymentMethodPicker
              value={form.paymentMethod}
              onChange={(label) => setForm({ ...form, paymentMethod: label })}
            />
            <span className="hint">Add or manage payment methods in Settings → Payment methods.</span>
          </div>

          {editing && (
            <Field
              label="Status"
              as="select"
              value={form.status}
              onChange={set('status')}
              options={[
                { value: 'active', label: 'Active' },
                { value: 'cancelled', label: 'Cancelled' },
                { value: 'expired', label: 'Expired' },
              ]}
            />
          )}

          {error && <div className="form-error">{error}</div>}

          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Button type="button" variant="ghost" onClick={() => navigate('/subscriptions')}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={busy}>
              <Plus size={15} />
              {editing ? 'Save changes' : 'Add subscription'}
            </Button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
