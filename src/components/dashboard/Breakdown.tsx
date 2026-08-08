import { useMemo } from 'react';
import { CATEGORY_LIST, categoryColor } from '../../lib/brandLogos.js';
import { money, monthlyEquivalent, title } from '../../lib/format.js';
import { useTheme } from '../../context/ThemeContext.jsx';
import type { Subscription } from '../../lib/types.js';

export function Breakdown({ subscriptions, currency = 'USD' }: { subscriptions: Subscription[]; currency?: string }) {
  const { theme } = useTheme();
  const dark = theme === 'dark';

  const { categoryData, totalSpend } = useMemo(() => {
    const active = subscriptions.filter(s => s.status === 'active');
    const totals: Record<string, { spend: number; count: number }> = {};
    CATEGORY_LIST.forEach(c => { totals[c.id] = { spend: 0, count: 0 }; });

    active.forEach(s => {
      const key = totals[s.category] ? s.category : 'other';
      totals[key].spend += monthlyEquivalent(s);
      totals[key].count += 1;
    });

    const sum = Object.values(totals).reduce((acc, c) => acc + c.spend, 0);

    const present = CATEGORY_LIST.map(c => ({
      id: c.id,
      label: title(c.id),
      spend: totals[c.id].spend,
      count: totals[c.id].count,
      pct: sum > 0 ? (totals[c.id].spend / sum) * 100 : 0,
      color: categoryColor(c.id, { dark }),
    })).filter(c => c.count > 0).sort((a, b) => b.spend - a.spend);

    return { categoryData: present, totalSpend: sum };
  }, [subscriptions, dark]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="segmented" style={{ height: 12, borderRadius: 8, background: 'var(--surface-2)', padding: 2 }}>
        {categoryData.map(c => (
          <i
            key={c.id}
            title={`${c.label}: ${money(c.spend, currency)} (${Math.round(c.pct)}%)`}
            style={{
              background: c.color,
              width: `${Math.max(2, c.pct)}%`,
              borderRadius: 6,
              transition: 'all 0.3s ease',
            }}
          />
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
        {categoryData.map(c => (
          <div
            key={c.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              padding: '8px 12px',
              borderRadius: 'var(--r-2)',
              background: 'var(--surface-2)',
              border: '1px solid var(--line)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <i style={{ width: 10, height: 10, borderRadius: '50%', background: c.color, flexShrink: 0, display: 'inline-block' }} />
              <div style={{ minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {c.label}
                </span>
                <small style={{ display: 'block', fontSize: 10, color: 'var(--muted)' }}>
                  {c.count} sub{c.count === 1 ? '' : 's'} · {Math.round(c.pct)}%
                </small>
              </div>
            </div>
            <b style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }}>
              {money(c.spend, currency)}
            </b>
          </div>
        ))}
        {categoryData.length === 0 && (
          <span className="muted" style={{ fontSize: 13 }}>No active subscriptions tracked yet.</span>
        )}
      </div>
    </div>
  );
}
