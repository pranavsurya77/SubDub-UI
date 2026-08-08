import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pencil, Trash2, Plus, Search, LayoutGrid, List, ChevronDown, AlertCircle } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell.jsx';
import { Topbar } from '../components/layout/Topbar.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Status } from '../components/ui/Status.jsx';
import { BrandIcon } from '../components/brand/BrandIcon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSubscriptions } from '../context/SubscriptionsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { api } from '../lib/api.js';
import { CATEGORY_LIST, categoryColor } from '../lib/brandLogos.js';
import { money, monthlyEquivalent, title, daysLeft } from '../lib/format.js';
import { DetailPanel } from '../components/dashboard/DetailPanel.jsx';
import type { Subscription } from '../lib/types.js';

type ViewMode = 'list' | 'cards';

export function SubscriptionsPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { subscriptions, remove, error } = useSubscriptions();
  const toast = useToast();
  const { theme } = useTheme();
  const dark = theme === 'dark';
  const [view, setView] = useState<ViewMode>(() => (localStorage.getItem('subdub.subs.view') as ViewMode) || 'list');

  const [query, setQuery] = useState<string>('');
  const [category, setCategory] = useState<string>('all');
  const [status, setStatus] = useState<string>('all');
  const [sort, setSort] = useState<string>('name');
  const [activeSub, setActiveSub] = useState<Subscription | null>(null);

  const onChangeView = (v: ViewMode) => {
    setView(v);
    localStorage.setItem('subdub.subs.view', v);
  };

  const filtered = useMemo(() => {
    let list = [...subscriptions];
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(s => s.name.toLowerCase().includes(q) || (s.paymentMethod || '').toLowerCase().includes(q) || (s.plan || '').toLowerCase().includes(q));
    }
    if (category !== 'all') list = list.filter(s => s.category === category);
    if (status !== 'all') list = list.filter(s => s.status === status);
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'price') list.sort((a, b) => monthlyEquivalent(b) - monthlyEquivalent(a));
    if (sort === 'renewal') list.sort((a, b) => new Date(a.renewalDate || 0).getTime() - new Date(b.renewalDate || 0).getTime());
    if (sort === 'recent') list.sort((a, b) => new Date(b.startDate || 0).getTime() - new Date(a.startDate || 0).getTime());
    return list;
  }, [subscriptions, query, category, status, sort]);

  const totalMonthly = filtered.reduce((sum, s) => sum + monthlyEquivalent(s), 0);

  const onDelete = async (sub: Subscription) => {
    try {
      await api.del(`/subscriptions/${sub._id}`);
      remove(sub._id);
      toast.success(`${sub.name} deleted`);
      setActiveSub(null);
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Failed to delete');
    }
  };

  const onNavigate = (id: string) => navigate(`/${id}`);

  return (
    <AppShell user={user} active="subscriptions" onNavigate={onNavigate} onLogout={() => { logout(); navigate('/'); }}>
      <Topbar
        kicker="Workspace"
        title="Subscriptions"
        description={`${filtered.length} of ${subscriptions.length} subscriptions · ${money(totalMonthly)}/mo`}
        onAdd={() => navigate('/add')}
        rightSlot={
          <div className="view-toggle" role="group" aria-label="View mode">
            <button className={view === 'list' ? 'active' : ''} onClick={() => onChangeView('list')} aria-label="List view">
              <List size={14} />
            </button>
            <button className={view === 'cards' ? 'active' : ''} onClick={() => onChangeView('cards')} aria-label="Card view">
              <LayoutGrid size={14} />
            </button>
          </div>
        }
      />

      <div className="filter-row">
        <div className="search" style={{ position: 'relative', flex: '1 1 220px', minWidth: 200 }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-2)' }} />
          <input
            type="search"
            placeholder="Search by name, plan, or payment method…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ paddingLeft: 32, height: 32, fontSize: 12 }}
          />
        </div>
        <DropdownFilter label="Category" value={category} onChange={setCategory} options={[
          { value: 'all', label: 'All categories' },
          ...CATEGORY_LIST.map(c => ({ value: c.id, label: c.label })),
        ]} compact />
        <DropdownFilter label="Status" value={status} onChange={setStatus} options={[
          { value: 'all', label: 'All statuses' },
          { value: 'active', label: 'Active' },
          { value: 'cancelled', label: 'Cancelled' },
          { value: 'expired', label: 'Expired' },
        ]} compact />
        <DropdownFilter label="Sort" value={sort} onChange={setSort} options={[
          { value: 'name', label: 'Name (A → Z)' },
          { value: 'price', label: 'Price (high → low)' },
          { value: 'renewal', label: 'Next renewal' },
          { value: 'recent', label: 'Recently added' },
        ]} compact />
      </div>

      {error && subscriptions.length === 0 && (
        <div className="form-error" style={{ marginBottom: 16 }}>
          <AlertCircle size={14} /> Couldn't load your subscriptions — {error.message}
        </div>
      )}

      {view === 'list' ? (
        <div className="table">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th className="num">Price</th>
                <th>Frequency</th>
                <th>Status</th>
                <th>Next renewal</th>
                <th style={{ width: 90 }}></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(sub => (
                <tr key={sub._id}>
                  <td>
                    <button className="row-name" onClick={() => setActiveSub(sub)}>
                      <BrandIcon name={sub.name} category={sub.category} size={32} rounded={8} colored dark={dark} />
                      <span>
                        <b>{sub.name}{sub.plan ? <span className="muted" style={{ fontWeight: 500 }}> · {sub.plan}</span> : null}</b>
                        <small>{sub.paymentMethod || 'No payment method'}</small>
                      </span>
                    </button>
                  </td>
                  <td><span className="chip muted">{title(sub.category)}</span></td>
                  <td className="num"><b>{money(sub.price, sub.currency)}</b></td>
                  <td className="muted">{title(sub.frequency)}</td>
                  <td><Status status={sub.status} /></td>
                  <td className="muted">{sub.renewalDate ? new Date(sub.renewalDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '—'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                      <button className="btn ghost icon size-sm" onClick={() => navigate('/edit', { state: { sub } })} aria-label="Edit">
                        <Pencil size={14} />
                      </button>
                      <button className="btn ghost icon size-sm" onClick={() => onDelete(sub)} aria-label="Delete" style={{ color: 'var(--danger)' }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="table-empty">
              <p style={{ marginBottom: 12 }}>No subscriptions match these filters.</p>
              <Button variant="secondary" size="sm" onClick={() => { setQuery(''); setCategory('all'); setStatus('all'); }}>Reset filters</Button>
            </div>
          )}
        </div>
      ) : (
        <div className="card-grid stagger">
          {filtered.map(sub => (
            <button
              key={sub._id}
              className="sub-card hover-lift"
              onClick={() => setActiveSub(sub)}
            >
              <div className="sub-card-head">
                <BrandIcon name={sub.name} category={sub.category} size={52} rounded={12} colored dark={dark} />
                <div className="sub-card-meta">
                  <b>{sub.name}</b>
                  <small>{sub.plan ? `${sub.plan} · ` : ''}{title(sub.category)}</small>
                </div>
                <Status status={sub.status} />
              </div>
              <div className="sub-card-amount">
                <b>{money(sub.price, sub.currency)}</b>
                <small>/ {sub.frequency}</small>
              </div>
              <div className="sub-card-foot">
                <div>
                  <small className="muted" style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Renews</small>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{sub.renewalDate ? new Date(sub.renewalDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '—'}</div>
                </div>
                <div>
                  <small className="muted" style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Method</small>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{sub.paymentMethod || '—'}</div>
                </div>
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="empty" style={{ gridColumn: '1 / -1', padding: 60 }}>
              <p style={{ marginBottom: 12 }}>No subscriptions match these filters.</p>
              <Button variant="secondary" size="sm" onClick={() => { setQuery(''); setCategory('all'); setStatus('all'); }}>Reset filters</Button>
            </div>
          )}
        </div>
      )}

      <DetailPanel
        sub={activeSub}
        onClose={() => setActiveSub(null)}
        onEdit={(s) => { setActiveSub(null); navigate('/edit', { state: { sub: s } }); }}
        onDelete={onDelete}
      />
    </AppShell>
  );
}

function DropdownFilter({ label, value, onChange, options, compact = false }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const current = options.find(o => o.value === value)?.label || 'All';
  return (
    <div className="filter-dd">
      <button type="button" className="filter-trigger" onClick={() => setOpen(!open)}>
        <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {compact ? <b>{current}</b> : <>{label}: <b>{current}</b></>}
        </span>
        <ChevronDown size={12} />
      </button>
      {open && (
        <>
          <div className="filter-scrim" onClick={() => setOpen(false)} />
          <div className="filter-menu rise-sm">
            {options.map(o => (
              <button
                key={o.value}
                type="button"
                className={value === o.value ? 'active' : ''}
                onClick={() => { onChange(o.value); setOpen(false); }}
              >
                {o.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
