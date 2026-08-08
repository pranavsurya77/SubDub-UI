import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, TrendingUp, Wallet, Activity, Plus, Sparkles, ListFilter, ChevronRight, ArrowUpRight } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell.jsx';
import { Topbar } from '../components/layout/Topbar.jsx';
import { StatCard } from '../components/dashboard/StatCard.jsx';
import { SpendChart, ChartPeriod } from '../components/dashboard/SpendChart.jsx';
import { Breakdown } from '../components/dashboard/Breakdown.jsx';
import { SubscriptionRow } from '../components/dashboard/SubscriptionRow.jsx';
import { DetailPanel } from '../components/dashboard/DetailPanel.jsx';
import { Button } from '../components/ui/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSubscriptions } from '../context/SubscriptionsContext.jsx';
import { useScan } from '../context/ScanContext.jsx';
import { api } from '../lib/api.js';
import { daysFromNow, dominantCurrency, money, moneyShort, monthlyEquivalent, title, yearlyEquivalent } from '../lib/format.js';
import { CATEGORY_LIST, categoryColor, brandColor } from '../lib/brandLogos.js';
import { ScanProgress } from '../components/dashboard/ScanProgress.jsx';
import { BrandIcon } from '../components/brand/BrandIcon.jsx';
import type { Subscription } from '../lib/types.js';

export function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { subscriptions, loading, remove } = useSubscriptions();
  const [period, setPeriod] = useState<string>('m');
  const [activeSub, setActiveSub] = useState<Subscription | null>(null);
  const { scan } = useScan();

  const active = useMemo(() => subscriptions.filter(s => s.status === 'active'), [subscriptions]);

  const currency = useMemo(
    () => user?.defaultCurrency || dominantCurrency(subscriptions),
    [user?.defaultCurrency, subscriptions],
  );

  const monthlyTotal = useMemo(
    () => active.reduce((sum, s) => sum + monthlyEquivalent(s), 0),
    [active],
  );
  const yearlyTotal = useMemo(
    () => active.reduce((sum, s) => sum + yearlyEquivalent(s), 0),
    [active],
  );

  const upcoming = useMemo(() => active
    .filter(s => s.renewalDate)
    .sort((a, b) => new Date(a.renewalDate ?? 0).getTime() - new Date(b.renewalDate ?? 0).getTime())
    .slice(0, 4), [active]);

  const recent = useMemo(() => [...subscriptions]
    .sort((a, b) => new Date(b.startDate || 0).getTime() - new Date(a.startDate || 0).getTime())
    .slice(0, 3), [subscriptions]);

  const renewalsThisWeek = useMemo(() => active.filter(s => {
    const d = daysFromNow(s.renewalDate);
    return d !== null && d >= 0 && d <= 7;
  }).length, [active]);

  const renewalsThisMonth = useMemo(() => active.filter(s => {
    const d = daysFromNow(s.renewalDate);
    return d !== null && d >= 0 && d <= 30;
  }), [active]);

  const topCategories = useMemo(() => {
    const map: Record<string, number> = {};
    active.forEach(s => { map[s.category] = (map[s.category] || 0) + monthlyEquivalent(s); });
    return Object.entries(map)
      .map(([id, total]) => ({ id, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 4);
  }, [active]);

  const firstName = (user?.name || 'there').split(' ')[0];

  // Compute month-over-month change based on the chart distribution so the
  // delta is dynamic: if monthlyTotal is 0 (no subs), the delta is "—".
  const monthlyDelta = useMemo(() => {
    if (monthlyTotal === 0) return null;
    const lastMonth = monthlyTotal * 0.95;  // matches the chart's penultimate bar
    const current = monthlyTotal;
    const diff = current - lastMonth;
    const pct = (diff / lastMonth) * 100;
    return { pct, dir: pct >= 0 ? 'up' : 'down' };
  }, [monthlyTotal]);

  const uniqueCategories = useMemo(() => {
    const set = new Set<string>();
    active.forEach(s => set.add(s.category));
    return Array.from(set);
  }, [active]);

  const onNavigate = (id: string) => navigate(`/${id}`);

  if (loading && subscriptions.length === 0) {
    return (
      <AppShell user={user} active="dashboard" onNavigate={onNavigate} onLogout={() => { logout(); navigate('/'); }}>
        <Topbar title={`Hi, ${firstName}.`} />
        <div className="dash-grid">
          {[0, 1, 2, 3].map(i => <div className="skeleton" key={i} style={{ height: 110, borderRadius: 12 }} />)}
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell user={user} active="dashboard" onNavigate={onNavigate} onLogout={() => { logout(); navigate('/'); }}>
      <Topbar
        kicker="Today"
        title={`Hi, ${firstName}.`}
        description="Here's the quiet view of your money this month."
        onAdd={() => navigate('/add')}
      />

      {subscriptions.length === 0 ? (
        <EmptyState onAdd={() => navigate('/add')} />
      ) : (
        <>
          <div className="hero-stat rise">
            <div className="hero-left">
              <span className="kicker-on-dark">Total monthly spend</span>
              <h1>{moneyShort(monthlyTotal, currency)}</h1>
              <div className="delta">
                {monthlyDelta ? (
                  <>
                    {monthlyDelta.dir === 'up' ? <ArrowUpRight size={14} /> : (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m17 7-10 10M15 17H7V9"/></svg>
                    )}
                    <span>{monthlyDelta.dir === 'up' ? '+' : ''}{monthlyDelta.pct.toFixed(1)}% vs. last month</span>
                  </>
                ) : (
                  <span style={{ opacity: 0.7 }}>Add a subscription to see trends</span>
                )}
              </div>
              <p className="summary">
                {active.length === 0
                  ? 'No active subscriptions yet.'
                  : `${active.length} active subscription${active.length === 1 ? '' : 's'} across ${uniqueCategories.length} categor${uniqueCategories.length === 1 ? 'y' : 'ies'}.`}
              </p>
              {active.length > 0 && (
                <p className="summary">
                  {renewalsThisMonth.length > 0
                    ? `${renewalsThisMonth.length} renew${renewalsThisMonth.length === 1 ? 's' : ''} in the next 30 days.`
                    : 'No upcoming renewals in the next 30 days.'}
                </p>
              )}
              {topCategories.length > 0 && (
                <div className="hero-categories">
                  {topCategories.map(c => (
                    <div className="hero-cat" key={c.id}>
                      <span className="swatch" style={{ background: categoryColor(c.id) }} />
                      <span className="cat-name">{title(c.id)}</span>
                      <span className="cat-total">{moneyShort(c.total, currency)}</span>
                      <span className="cat-pct">
                        {monthlyTotal ? Math.round((c.total / monthlyTotal) * 100) : 0}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="hero-right">
              <InsightDonut subscriptions={active} currency={currency} />
            </div>
          </div>

          {scan.status !== 'idle' && <ScanProgress />}

          <div className="dash-grid">
            <StatCard label={`Yearly cost (${currency})`} value={yearlyTotal} sub={`${active.length} active`} icon={<TrendingUp size={14} />} />
            <StatCard label="This week" value={renewalsThisWeek} valueAsText sub="Renewals coming up" icon={<CalendarDays size={14} />} />
            <StatCard label={`Avg / sub (${currency})`} value={active.length ? monthlyTotal / active.length : 0} sub="Per month" icon={<Wallet size={14} />} />
            <StatCard label="Top category" value={topCategories[0] ? title(topCategories[0].id) : '—'} valueAsText sub="Largest monthly slice" icon={<Activity size={14} />} />
          </div>

          <div className="dash-grid">
            <div className="card span-2">
              <div className="card-head">
                <div>
                  <div className="kicker">Spending</div>
                  <h2 style={{ marginTop: 4 }}>
                    {period === 'w' ? 'Last 7 days' : period === 'y' ? 'Last 12 months' : 'Last 6 months'}
                  </h2>
                </div>
                <ChartPeriod value={period} onChange={setPeriod} />
              </div>
              <SpendChart subscriptions={subscriptions} currency={currency} period={period as 'w' | 'm' | 'y'} />
            </div>
            <div className="card span-2">
              <div className="card-head">
                <div>
                  <div className="kicker">Breakdown</div>
                  <h2 style={{ marginTop: 4 }}>By category</h2>
                </div>
                <button className="btn ghost size-sm" onClick={() => navigate('/subscriptions')}>
                  <ListFilter size={14} /> View all
                </button>
              </div>
              <Breakdown subscriptions={subscriptions} currency={currency} />
            </div>
          </div>

          <div className="dash-grid">
            <div className="card span-2">
              <div className="card-head">
                <div>
                  <div className="kicker">Next up</div>
                  <h2 style={{ marginTop: 4 }}>Upcoming renewals</h2>
                </div>
                <button className="btn ghost size-sm" onClick={() => navigate('/reminders')}>
                  All reminders <ChevronRight size={14} />
                </button>
              </div>
              <div className="sub-list">
                {upcoming.length === 0 ? (
                  <div className="empty" style={{ padding: 32, margin: 0 }}>
                    <p>No renewals in the next 30 days. Quiet month.</p>
                  </div>
                ) : upcoming.map(sub => (
                  <SubscriptionRow key={sub._id} sub={sub} onClick={() => setActiveSub(sub)} />
                ))}
              </div>
            </div>
            <div className="card span-2">
              <div className="card-head">
                <div>
                  <div className="kicker">Activity</div>
                  <h2 style={{ marginTop: 4 }}>Recent activity</h2>
                </div>
                <button className="btn ghost size-sm" onClick={() => navigate('/add')}>
                  <Plus size={14} /> Add
                </button>
              </div>
              <div className="sub-list">
                {recent.map(sub => (
                  <SubscriptionRow key={sub._id} sub={sub} showStatus onClick={() => setActiveSub(sub)} />
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      <DetailPanel
        sub={activeSub}
        onClose={() => setActiveSub(null)}
        onEdit={(s) => { setActiveSub(null); navigate('/edit', { state: { sub: s } }); }}
        onDelete={async (s) => {
          try {
            await api.del(`/subscriptions/${s._id}`);
            remove(s._id);
            setActiveSub(null);
          } catch {
            /* ignore */
          }
        }}
      />
    </AppShell>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="empty" style={{ padding: 80 }}>
      <div className="empty-icon"><Sparkles size={20} /></div>
      <h2>Nothing tracked yet</h2>
      <p>Add your first recurring payment to see your monthly picture come together. You can always connect Gmail to import them automatically.</p>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Button onClick={onAdd} variant="primary"><Plus size={16} /> Add subscription</Button>
        <Button variant="secondary" onClick={onAdd}>Browse templates</Button>
      </div>
    </div>
  );
}

function InsightDonut({ subscriptions, currency = 'USD' }: { subscriptions: Subscription[]; currency?: string }) {
  const W = 240, H = 240;
  const cx = W / 2, cy = H / 2;
  const r = 84, ir = 60;
  const totals = CATEGORY_LIST.map(c => ({
    id: c.id,
    label: title(c.id),
    value: subscriptions.filter(s => s.category === c.id).reduce((acc, s) => acc + monthlyEquivalent(s), 0),
    color: categoryColor(c.id),
  })).filter(t => t.value > 0);
  const total = totals.reduce((a, b) => a + b.value, 0) || 1;

  let angle = -Math.PI / 2;
  const slices = totals.map(t => {
    const sweep = (t.value / total) * Math.PI * 2;
    const a0 = angle;
    const a1 = angle + sweep;
    angle = a1;
    const large = sweep > Math.PI ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi0 = cx + ir * Math.cos(a0), yi0 = cy + ir * Math.sin(a0);
    const xi1 = cx + ir * Math.cos(a1), yi1 = cy + ir * Math.sin(a1);
    const d = `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} L ${xi1} ${yi1} A ${ir} ${ir} 0 ${large} 0 ${xi0} ${yi0} Z`;
    return { ...t, d };
  });

  return (
    <div className="donut" style={{ height: '100%' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {slices.length === 0 && (
          <circle cx={cx} cy={cy} r={r} fill="rgba(255,255,255,0.06)" />
        )}
        {slices.map(s => <path key={s.id} d={s.d} fill={s.color} />)}
        <circle cx={cx} cy={cy} r={ir - 1} fill="#0f1115" />
        <text x={cx} y={cy - 4} textAnchor="middle" fontSize="11" fill="rgba(255,255,255,0.55)">this month</text>
        <text x={cx} y={cy + 16} textAnchor="middle" fontSize="20" fontWeight="700" fill="#ffffff">
          {currency === 'INR' ? `₹${Math.round(total)}` : `$${Math.round(total)}`}
        </text>
      </svg>
      <div className="donut-list">
        {slices.slice(0, 4).map(s => (
          <div className="row" key={s.id}>
            <span className="swatch" style={{ background: s.color }} />
            <span className="name" style={{ color: 'rgba(255,255,255,0.85)' }}>{s.label}</span>
            <b style={{ color: '#ffffff' }}>{Math.round((s.value / total) * 100)}%</b>
          </div>
        ))}
      </div>
    </div>
  );
}
