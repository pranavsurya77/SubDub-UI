import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell.jsx';
import { Topbar } from '../components/layout/Topbar.jsx';
import { Button } from '../components/ui/Button.jsx';
import { BrandIcon } from '../components/brand/BrandIcon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSubscriptions } from '../context/SubscriptionsContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { categoryColor, brandColor } from '../lib/brandLogos.js';
import { formatDate, money, title, daysFromNow } from '../lib/format.js';
import { Sheet } from '../components/ui/Sheet.jsx';
import { DetailPanel } from '../components/dashboard/DetailPanel.jsx';
import type { Subscription } from '../lib/types.js';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export function RenewalsPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { subscriptions } = useSubscriptions();
  const { theme } = useTheme();
  const dark = theme === 'dark';

  const today = new Date();
  const [month, setMonth] = useState<number>(today.getMonth());
  const [year, setYear] = useState<number>(today.getFullYear());
  const [selected, setSelected] = useState<Subscription | null>(null);

  const calendarDays = useMemo(() => buildCalendar(month, year), [month, year]);
  const renewalByDate = useMemo(() => {
    const map = new Map<string, Subscription[]>();
    subscriptions.forEach(sub => {
      if (!sub.renewalDate) return;
      const key = new Date(sub.renewalDate).toISOString().slice(0, 10);
      const list = map.get(key) || [];
      list.push(sub);
      map.set(key, list);
    });
    return map;
  }, [subscriptions]);

  const go = (delta: number) => {
    let m = month + delta, y = year;
    if (m < 0) { m = 11; y -= 1; }
    if (m > 11) { m = 0; y += 1; }
    setMonth(m);
    setYear(y);
  };

  const onNavigate = (id: string) => navigate(`/${id}`);

  return (
    <AppShell user={user} active="renewals" onNavigate={onNavigate} onLogout={() => { logout(); navigate('/'); }}>
      <Topbar
        kicker="Calendar"
        title="Renewals"
        description="Tap a renewal marker to see the details."
        onAdd={() => navigate('/add')}
        rightSlot={
          <Button variant="secondary" size="sm" onClick={() => navigate('/reminders')}>
            Reminders
          </Button>
        }
      />

      <div className="card">
        <div className="card-head">
          <div>
            <div className="kicker">{year}</div>
            <h2 style={{ marginTop: 4 }}>{MONTHS[month]}</h2>
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            <Button variant="secondary" size="sm" icon onClick={() => go(-1)} aria-label="Previous month">
              <ChevronLeft size={14} />
            </Button>
            <Button variant="secondary" size="sm" onClick={() => { setMonth(today.getMonth()); setYear(today.getFullYear()); }}>Today</Button>
            <Button variant="secondary" size="sm" icon onClick={() => go(1)} aria-label="Next month">
              <ChevronRight size={14} />
            </Button>
          </div>
        </div>

        <div className="calendar">
          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
            <div className="cal-head" key={d}>{d}</div>
          ))}
          {calendarDays.map((day, i) => {
            const key = day.date.toISOString().slice(0, 10);
            const renewals = renewalByDate.get(key) || [];
            const isToday = day.date.toDateString() === today.toDateString();
            return (
              <div className={`day ${day.muted ? 'muted' : ''} ${isToday ? 'today' : ''}`} key={i}>
                <div className="num">{day.date.getDate()}</div>
                <div className="cal-marks">
                  {renewals.slice(0, 3).map(sub => (
                    <button
                      key={sub._id}
                      type="button"
                      className="cal-mark"
                      style={{ '--mark-color': brandColor(sub.name) } as React.CSSProperties}
                      onClick={() => setSelected(sub)}
                      title={`${sub.name} — ${money(sub.price, sub.currency)}`}
                    >
                      <BrandIcon name={sub.name} category={sub.category} size={30} colored dark={dark} />
                    </button>
                  ))}
                  {renewals.length > 3 && <span className="cal-overflow">+{renewals.length - 3}</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Sheet open={!!selected} onClose={() => setSelected(null)} title="Renewal details">
        {selected && (
          <RenewalPreview sub={selected} onEdit={() => {
            const s = selected;
            setSelected(null);
            navigate('/edit', { state: { sub: s } });
          }} />
        )}
      </Sheet>
    </AppShell>
  );
}

function RenewalPreview({ sub, onEdit }: { sub: Subscription; onEdit: () => void }) {
  const days = daysFromNow(sub.renewalDate);
  return (
    <div className="stack gap-4">
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <BrandIcon name={sub.name} category={sub.category} size={52} rounded={12} colored />
        <div>
          <h2 style={{ fontSize: 20 }}>{sub.name}{sub.plan ? <span className="muted" style={{ fontWeight: 500, marginLeft: 8 }}>· {sub.plan}</span> : null}</h2>
          <p className="muted" style={{ fontSize: 12, marginTop: 2 }}>{title(sub.category)} · {title(sub.frequency)}</p>
        </div>
      </div>
      <div className="detail-section">
        <div className="plan-line"><span>Renews on</span><b>{formatDate(sub.renewalDate)}</b></div>
        <div className="plan-line"><span>Days to renewal</span>
          <b style={{ color: days !== null && days <= 3 ? 'var(--danger)' : days !== null && days <= 7 ? 'var(--warning)' : 'inherit' }}>
            {days === null ? '—' : days < 0 ? `${Math.abs(days)} days ago` : days === 0 ? 'Today' : `in ${days} days`}
          </b>
        </div>
        <div className="plan-line"><span>Price</span><b>{money(sub.price, sub.currency)} <small style={{ color: 'var(--muted)' }}>/ {sub.frequency}</small></b></div>
        <div className="plan-line"><span>Payment method</span><b>{sub.paymentMethod || '—'}</b></div>
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <Button variant="ghost" onClick={onEdit}>Edit</Button>
        <Button variant="primary" onClick={onEdit}>Open subscription</Button>
      </div>
    </div>
  );
}

function buildCalendar(month: number, year: number): { date: Date; muted: boolean }[] {
  const first = new Date(year, month, 1);
  const start = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();
  const cells: { date: Date; muted: boolean }[] = [];
  for (let i = 0; i < start; i++) {
    cells.push({ date: new Date(year, month - 1, daysInPrev - start + i + 1), muted: true });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ date: new Date(year, month, d), muted: false });
  }
  while (cells.length % 7 !== 0) {
    const last = cells[cells.length - 1].date;
    const next = new Date(last);
    next.setDate(next.getDate() + 1);
    cells.push({ date: next, muted: next.getMonth() !== month });
  }
  return cells;
}
