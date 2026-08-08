import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, ListChecks, Sparkles, X } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell.jsx';
import { Topbar } from '../components/layout/Topbar.jsx';
import { Button } from '../components/ui/Button.jsx';
import { BrandIcon } from '../components/brand/BrandIcon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSubscriptions } from '../context/SubscriptionsContext.jsx';
import { daysFromNow, formatDate, money, monthlyEquivalent, title, yearlyEquivalent } from '../lib/format.js';

const RANGES = [
  { id: 'overdue', label: 'Overdue', match: (d: number | null) => d !== null && d < 0 },
  { id: 'today', label: 'Today', match: (d: number | null) => d === 0 },
  { id: '7d', label: 'Next 7 days', match: (d: number | null) => d !== null && d > 0 && d <= 7 },
  { id: '30d', label: 'Next 30 days', match: (d: number | null) => d !== null && d > 7 && d <= 30 },
  { id: '90d', label: 'Next 90 days', match: (d: number | null) => d !== null && d > 30 && d <= 90 },
  { id: 'later', label: 'Later', match: (d: number | null) => d !== null && d > 90 },
  { id: 'none', label: 'No renewal date', match: (d: number | null) => d === null },
];

export function RemindersPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { subscriptions } = useSubscriptions();

  const [range, setRange] = useState<string>('all');

  const upcoming = useMemo(() => {
    return subscriptions
      .filter(s => s.status === 'active')
      .map(s => ({ sub: s, days: daysFromNow(s.renewalDate) }))
      .sort((a, b) => (a.days ?? 99999) - (b.days ?? 99999));
  }, [subscriptions]);

  const filtered = useMemo(() => {
    if (range === 'all') return upcoming;
    const r = RANGES.find(x => x.id === range);
    if (!r) return upcoming;
    return upcoming.filter(({ days }) => r.match(days));
  }, [upcoming, range]);

  const grouped = useMemo(() => {
    const map = new Map<string, { sub: typeof upcoming[0]['sub']; days: number | null }[]>();
    for (const item of filtered) {
      let key = 'Later';
      const d = item.days;
      if (d === null) key = 'No date';
      else if (d < 0) key = 'Overdue';
      else if (d === 0) key = 'Today';
      else if (d <= 7) key = 'Next 7 days';
      else if (d <= 30) key = 'Next 30 days';
      else if (d <= 90) key = 'Next 90 days';
      else key = 'Later';
      const arr = map.get(key) || [];
      arr.push(item);
      map.set(key, arr);
    }
    return map;
  }, [filtered]);

  const onNavigate = (id: string) => navigate(`/${id}`);
  const totalDue30 = upcoming.filter(u => u.days !== null && u.days >= 0 && u.days <= 30).reduce((acc, u) => acc + Number(u.sub.price || 0), 0);

  const groupOrder = ['Overdue', 'Today', 'Next 7 days', 'Next 30 days', 'Next 90 days', 'Later', 'No date'];

  return (
    <AppShell user={user} active="reminders" onNavigate={onNavigate} onLogout={() => { logout(); navigate('/'); }}>
      <Topbar
        kicker="Reminders"
        title="What's coming up"
        description={`${upcoming.length} active subscription${upcoming.length === 1 ? '' : 's'} tracked. ${money(totalDue30)} renewing in the next 30 days.`}
        rightSlot={
          <Button variant="secondary" size="sm" onClick={() => navigate('/renewals')}>
            <Calendar size={14} /> Calendar
          </Button>
        }
      />

      <div className="reminders-toolbar">
        {[{ id: 'all', label: 'All' }, ...RANGES].map(r => (
          <button
            key={r.id}
            className={`chip-filter ${range === r.id ? 'active' : ''}`}
            onClick={() => setRange(r.id)}
          >
            {r.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty" style={{ padding: 60 }}>
          <div className="empty-icon"><ListChecks size={20} /></div>
          <h2>No reminders here</h2>
          <p>Either nothing is coming up in this range, or all your active subscriptions already renewed.</p>
          <Button variant="secondary" onClick={() => setRange('all')}>View all</Button>
        </div>
      ) : (
        groupOrder
          .filter(g => grouped.has(g))
          .map(g => {
            const items = grouped.get(g) || [];
            return (
              <section key={g} className="reminder-group">
                <header className="reminder-group-head">
                  <h3>{g}</h3>
                  <span className="muted" style={{ fontSize: 12 }}>{items.length} item{items.length === 1 ? '' : 's'}</span>
                </header>
                <div className="reminder-list stagger">
                  {items.map(({ sub, days }) => (
                    <ReminderRow key={sub._id} sub={sub} days={days} />
                  ))}
                </div>
              </section>
            );
          })
      )}
    </AppShell>
  );
}

function ReminderRow({ sub, days }: { sub: ReturnType<typeof useSubscriptions>['subscriptions'][0]; days: number | null }) {
  const urgency = days === null ? 'none' : days < 0 ? 'overdue' : days === 0 ? 'today' : days <= 3 ? 'urgent' : days <= 7 ? 'soon' : days <= 30 ? 'normal' : 'far';
  return (
    <div className={`reminder-row urgency-${urgency}`}>
      <div className="reminder-when">
        <div className="reminder-days">
          {days === null ? '—' : days < 0 ? `${Math.abs(days)}d ago` : days === 0 ? 'Today' : `${days}d`}
        </div>
        <div className="reminder-date">{formatDate(sub.renewalDate)}</div>
      </div>
      <div className="reminder-name">
        <BrandIcon name={sub.name} category={sub.category} size={40} rounded={10} colored />
        <div>
          <b>{sub.name}{sub.plan ? <span className="muted" style={{ fontWeight: 500 }}> · {sub.plan}</span> : null}</b>
          <small>{title(sub.category)} · {title(sub.frequency)} · {sub.paymentMethod || '—'}</small>
        </div>
      </div>
      <div className="reminder-amount">
        <b>{money(sub.price, sub.currency)}</b>
        <small>{money(monthlyEquivalent(sub))}/mo eq.</small>
      </div>
    </div>
  );
}
