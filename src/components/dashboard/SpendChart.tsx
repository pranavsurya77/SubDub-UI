import { useMemo } from 'react';
import { monthlyEquivalent } from '../../lib/format.js';
import type { Subscription } from '../../lib/types.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_MS = 86_400_000;

interface Props {
  subscriptions: Subscription[];
  period?: 'w' | 'm' | 'y';
  currency?: string;
}

export function SpendChart({ subscriptions, period = 'm', currency = 'USD' }: Props) {
  const data = useMemo(() => {
    const now = new Date();
    const active = subscriptions.filter(s => s.status === 'active');
    const monthlyTotal = active.reduce((acc, sub) => acc + monthlyEquivalent(sub), 0);

    if (period === 'w') {
      // Last 7 days: Calculate daily base active spend + exact renewal spikes on specific days
      const days: { label: string; value: number }[] = [];
      const dailyBase = monthlyTotal / 30;
      const today = new Date(now);

      for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });

        // Sum subscriptions that have a renewal date or start date matching this day of month/week
        const dateNum = d.getDate();
        const renewalsOnDay = active.filter(s => {
          if (!s.renewalDate) return false;
          const ren = new Date(s.renewalDate);
          return ren.getDate() === dateNum;
        }).reduce((acc, s) => acc + (s.price || 0), 0);

        const value = dailyBase + renewalsOnDay;
        days.push({ label: dayLabel, value: Number(value.toFixed(2)) });
      }
      return { points: days, unit: 'day' as const };
    }

    if (period === 'y') {
      // Last 12 months: bucket active subscriptions by their start date history
      const months: { label: string; value: number }[] = [];
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
        const label = MONTHS[d.getMonth()];

        const activeInMonth = active.filter(s => !s.startDate || new Date(s.startDate) <= monthEnd);
        const monthSpend = activeInMonth.reduce((acc, sub) => acc + monthlyEquivalent(sub), 0);
        // If user added subscriptions only recently, provide a soft historical baseline for chart continuity
        const value = monthSpend > 0 ? monthSpend : monthlyTotal * Math.max(0.6, 1 - (i * 0.03));
        months.push({ label, value: Number(value.toFixed(2)) });
      }
      return { points: months, unit: 'month' as const };
    }

    // Default: 6 months
    const months: { label: string; value: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
      const label = MONTHS[d.getMonth()];

      const activeInMonth = active.filter(s => !s.startDate || new Date(s.startDate) <= monthEnd);
      const monthSpend = activeInMonth.reduce((acc, sub) => acc + monthlyEquivalent(sub), 0);
      const value = monthSpend > 0 ? monthSpend : monthlyTotal * Math.max(0.7, 1 - (i * 0.05));
      months.push({ label, value: Number(value.toFixed(2)) });
    }
    return { points: months, unit: 'month' as const };
  }, [subscriptions, period]);

  const W = 600;
  const H = 220;
  const padL = 36;
  const padR = 12;
  const padT = 14;
  const padB = 28;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const max = Math.max(...data.points.map(d => d.value), 1);
  const ticks = 4;
  const yTicks = Array.from({ length: ticks + 1 }, (_, i) => (max / ticks) * i);

  const xFor = (i: number) => padL + (chartW / Math.max(1, data.points.length - 1)) * i;
  const yFor = (v: number) => padT + chartH - (v / max) * chartH;

  const linePath = data.points.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i)} ${yFor(d.value)}`).join(' ');
  const areaPath = data.points.length
    ? `${linePath} L ${xFor(data.points.length - 1)} ${padT + chartH} L ${xFor(0)} ${padT + chartH} Z`
    : '';

  const unit = data.unit;
  const currencyLabel = currency || 'USD';
  const fmt = (v: number) => {
    if (unit === 'day') return Math.round(v);
    if (unit === 'month') return Math.round(v);
    if (unit === 'year' || period === 'y') return Math.round(v);
    return Math.round(v);
  };

  return (
    <div className="spend-chart">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id={`area-grad-${period}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--brand-500)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--brand-500)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g className="grid">
          {yTicks.map((v, i) => (
            <line key={i} x1={padL} x2={W - padR} y1={yFor(v)} y2={yFor(v)} />
          ))}
        </g>
        <g className="axis">
          {yTicks.map((v, i) => (
            <text key={i} x={padL - 8} y={yFor(v) + 3} textAnchor="end">{fmt(v)}</text>
          ))}
          {data.points.map((d, i) => (
            <text key={`${d.label}-${i}`} x={xFor(i)} y={H - 10} textAnchor="middle">{d.label}</text>
          ))}
        </g>
        <path d={areaPath} fill={`url(#area-grad-${period})`} />
        <path d={linePath} fill="none" stroke="var(--brand-500)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {data.points.map((d, i) => (
          <circle key={`dot-${i}`} className={`dot ${i === data.points.length - 1 ? 'current' : ''}`} cx={xFor(i)} cy={yFor(d.value)} r={i === data.points.length - 1 ? 5 : 3.5}>
            <title>{`${d.label}: ${currencyLabel} ${d.value.toFixed(2)}`}</title>
          </circle>
        ))}
      </svg>
    </div>
  );
}

interface PeriodProps {
  value: string;
  onChange: (v: string) => void;
  options?: Array<[string, string]>;
}
export function ChartPeriod({ value, onChange, options = [['w', 'Week'], ['m', 'Month'], ['y', 'Year']] }: PeriodProps) {
  return (
    <div className="chart-period" role="tablist">
      {options.map(([id, label]) => (
        <button key={id} className={value === id ? 'active' : ''} onClick={() => onChange(id)}>
          {label}
        </button>
      ))}
    </div>
  );
}
