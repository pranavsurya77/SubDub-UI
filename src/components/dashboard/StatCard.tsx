import type { ReactNode } from 'react';

interface Props {
  label: string;
  value: string | number;
  sub?: ReactNode;
  delta?: number | string;
  deltaDir?: 'up' | 'down' | 'flat';
  icon?: ReactNode;
  elevated?: boolean;
  valueAsText?: boolean;
}

export function StatCard({ label, value, sub, delta, deltaDir, icon, elevated = false, valueAsText = false }: Props) {
  const dir = deltaDir || (typeof delta === 'number' && delta >= 0 ? 'up' : 'down');
  return (
    <div className={`stat rise ${elevated ? 'elevated' : ''}`}>
      {icon && <div className="icon">{icon}</div>}
      <div className="label">{label}</div>
      <div className="value">{valueAsText ? value : typeof value === 'number' ? formatValue(value) : value}</div>
      {(sub || delta !== undefined) && (
        <div className={`delta ${dir === 'up' ? 'up' : dir === 'down' ? 'down' : ''}`}>
          {delta !== undefined && (
            <span style={{ marginRight: 6, display: 'inline-flex', alignItems: 'center', gap: 2 }}>
              {dir === 'up' ? (
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>
              ) : dir === 'down' ? (
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m17 7-10 10M15 17H7V9"/></svg>
              ) : null}
              {typeof delta === 'number' ? `${Math.abs(delta)}%` : delta}
            </span>
          )}
          {sub}
        </div>
      )}
    </div>
  );
}

function formatValue(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 10_000)    return `${(v / 1_000).toFixed(1)}K`;
  if (Number.isInteger(v)) return v.toLocaleString();
  return v.toLocaleString(undefined, { maximumFractionDigits: 2 });
}
