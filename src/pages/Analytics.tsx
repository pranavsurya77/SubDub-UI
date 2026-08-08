import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, Calendar, BarChart3, AlertCircle, ArrowRight } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell.jsx';
import { Topbar } from '../components/layout/Topbar.jsx';
import { StatCard } from '../components/dashboard/StatCard.jsx';
import { SpendChart, ChartPeriod } from '../components/dashboard/SpendChart.jsx';
import { Breakdown } from '../components/dashboard/Breakdown.jsx';
import { Button } from '../components/ui/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSubscriptions } from '../context/SubscriptionsContext.jsx';
import { CATEGORY_LIST, categoryColor } from '../lib/brandLogos.js';
import { daysFromNow, money, moneyShort, monthlyEquivalent, title, yearlyEquivalent } from '../lib/format.js';

export function AnalyticsPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { subscriptions } = useSubscriptions();
  const [period, setPeriod] = useState<string>('m');

  const onNavigate = (id: string) => navigate(`/${id}`);

  const active = subscriptions.filter(s => s.status === 'active');
  const monthly = active.reduce((sum, s) => sum + monthlyEquivalent(s), 0);
  const yearly = active.reduce((sum, s) => sum + yearlyEquivalent(s), 0);
  const avgPerSub = active.length ? monthly / active.length : 0;

  const mostExpensive = useMemo(() => {
    return [...active].sort((a, b) => monthlyEquivalent(b) - monthlyEquivalent(a))[0];
  }, [active]);

  const renewalsNext30 = active.filter(s => {
    const d = daysFromNow(s.renewalDate);
    return d !== null && d >= 0 && d <= 30;
  });
  const renewalsValue = renewalsNext30.reduce((sum, s) => sum + Number(s.price || 0), 0);

  const byCategory = useMemo(() => {
    const map: Record<string, { count: number; total: number }> = {};
    CATEGORY_LIST.forEach(c => { map[c.id] = { count: 0, total: 0 }; });
    active.forEach(s => {
      const key = map[s.category] !== undefined ? s.category : 'other';
      map[key].count += 1;
      map[key].total += monthlyEquivalent(s);
    });
    return map;
  }, [active]);

  const sortedCategories = Object.entries(byCategory)
    .filter(([, v]) => v.count > 0)
    .sort((a, b) => b[1].total - a[1].total);

  return (
    <AppShell user={user} active="analytics" onNavigate={onNavigate} onLogout={() => { logout(); navigate('/'); }}>
      <Topbar kicker="Insights" title="Your spending, in focus." description="A clear picture of where your subscriptions sit month-to-month." />

      <div className="dash-grid">
        <StatCard label="Monthly total" value={monthly} sub={`${active.length} active`} icon={<TrendingUp size={14} />} elevated />
        <StatCard label="Yearly cost" value={yearly} sub="Across active subs" icon={<Calendar size={14} />} />
        <StatCard label="Avg / subscription" value={avgPerSub} sub="Per month" icon={<BarChart3 size={14} />} />
        <StatCard label="Due in 30 days" value={renewalsValue} sub={`${renewalsNext30.length} renewals`} icon={<AlertCircle size={14} />} />
      </div>

      <div className="dash-grid">
        <div className="card span-2">
          <div className="card-head">
            <div>
              <div className="kicker">Spending</div>
              <h2 style={{ marginTop: 4 }}>Last 6 months</h2>
            </div>
            <ChartPeriod value={period} onChange={setPeriod} />
          </div>
          <SpendChart subscriptions={subscriptions} />
        </div>
        <div className="card span-2">
          <div className="card-head">
            <div>
              <div className="kicker">Breakdown</div>
              <h2 style={{ marginTop: 4 }}>By category</h2>
            </div>
          </div>
          <Breakdown subscriptions={subscriptions} />
        </div>
      </div>

      {sortedCategories.length > 0 && (
        <div className="card" style={{ marginTop: 16 }}>
          <div className="card-head">
            <div>
              <div className="kicker">Ranked</div>
              <h2 style={{ marginTop: 4 }}>Categories by spend</h2>
            </div>
          </div>
          <div className="stack gap-2">
            {sortedCategories.map(([id, info], index) => {
              const pct = monthly ? (info.total / monthly) * 100 : 0;
              return (
                <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 24, fontSize: 12, color: 'var(--muted)', fontVariantNumeric: 'tabular-nums' }}>
                    {String(index + 1).padStart(2, '0')}
                  </div>
                  <div style={{ width: 110, fontSize: 13, fontWeight: 600 }}>{title(id)}</div>
                  <div style={{ flex: 1, height: 8, background: 'var(--surface-2)', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: categoryColor(id), borderRadius: 99, transition: 'width 540ms var(--ease)' }} />
                  </div>
                  <div style={{ width: 90, textAlign: 'right', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{money(info.total)}</div>
                  <div style={{ width: 50, textAlign: 'right', fontSize: 12, color: 'var(--muted)' }}>{pct.toFixed(0)}%</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {mostExpensive && (
        <div className="card" style={{ marginTop: 16 }}>
          <div className="card-head">
            <div>
              <div className="kicker">Heads up</div>
              <h2 style={{ marginTop: 4 }}>Your highest-spend subscription</h2>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 56, height: 56, borderRadius: 12,
              background: `${categoryColor(mostExpensive.category)}26`,
              color: categoryColor(mostExpensive.category),
              display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 22,
            }}>
              {mostExpensive.name[0]?.toUpperCase()}
            </div>
            <div style={{ flex: 1 }}>
              <b style={{ fontSize: 16 }}>{mostExpensive.name}{mostExpensive.plan ? <span className="muted" style={{ fontWeight: 500 }}> · {mostExpensive.plan}</span> : null}</b>
              <p className="muted" style={{ fontSize: 12, marginTop: 2 }}>{title(mostExpensive.category)} · {title(mostExpensive.frequency)}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <b style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.02em' }}>{moneyShort(monthlyEquivalent(mostExpensive))}</b>
              <small className="muted" style={{ display: 'block', fontSize: 11 }}>per month</small>
            </div>
            <Button variant="secondary" size="sm" onClick={() => navigate('/subscriptions')}>
              Review <ArrowRight size={13} />
            </Button>
          </div>
        </div>
      )}
    </AppShell>
  );
}
