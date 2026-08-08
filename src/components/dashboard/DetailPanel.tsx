import { useState } from 'react';
import { Pencil, Trash2, X } from 'lucide-react';
import { BrandIcon } from '../brand/BrandIcon.jsx';
import { Status } from '../ui/Status.jsx';
import { Button } from '../ui/Button.jsx';
import { daysLeft, formatDate, money, shortFrequency, title } from '../../lib/format.js';
import { useTheme } from '../../context/ThemeContext.jsx';
import type { Subscription } from '../../lib/types.js';

interface Props {
  sub: Subscription | null;
  onClose: () => void;
  onEdit?: (sub: Subscription) => void;
  onDelete?: (sub: Subscription) => void;
}

export function DetailPanel({ sub, onClose, onEdit, onDelete }: Props) {
  const { theme } = useTheme();
  const dark = theme === 'dark';
  const [confirming, setConfirming] = useState(false);

  if (!sub) return null;
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <aside className="sheet" role="dialog" aria-modal="true">
        <header>
          <h2 style={{ fontSize: 14 }}>Subscription details</h2>
          <button className="btn ghost icon size-sm" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </header>
        <div className="body">
          <div className="detail-hero">
            <BrandIcon name={sub.name} category={sub.category} size={56} rounded={12} colored dark={dark} />
            <div>
              <h2>{sub.name}{sub.plan && <span className="muted" style={{ fontWeight: 500, fontSize: 16, marginLeft: 8 }}>· {sub.plan}</span>}</h2>
              <p>{title(sub.category)} · {title(sub.frequency)}</p>
            </div>
          </div>

          <div className="detail-section">
            <div className="section-title">
              <h3>Plan &amp; billing</h3>
              <Button size="sm" variant="secondary" onClick={() => onEdit?.(sub)}>
                <Pencil size={13} /> Edit
              </Button>
            </div>
            <div className="plan-line"><span>Price</span><b>{money(sub.price, sub.currency)} <small style={{ color: 'var(--muted)' }}>/ {shortFrequency(sub.frequency)}</small></b></div>
            {sub.plan && <div className="plan-line"><span>Plan</span><b>{sub.plan}</b></div>}
            <div className="plan-line"><span>Payment method</span><b>{sub.paymentMethod || 'Not set'}</b></div>
            <div className="plan-line"><span>Status</span><Status status={sub.status} /></div>
            <div className="plan-line"><span>Started</span><b>{formatDate(sub.startDate)}</b></div>
            <div className="plan-line"><span>Next renewal</span><b>{formatDate(sub.renewalDate) || '—'}</b></div>
          </div>

          <div className="detail-section">
            <h3>Quick stats</h3>
            <div className="detail-stats">
              <div>
                <small>Days left</small>
                <b>{daysLeft(sub.renewalDate) ?? '—'}</b>
              </div>
              <div>
                <small>Yearly cost</small>
                <b>{money((Number(sub.price) || 0) * (sub.frequency === 'yearly' ? 1 : sub.frequency === 'monthly' ? 12 : sub.frequency === 'weekly' ? 52 : 365), sub.currency)}</b>
              </div>
            </div>
          </div>

          <Button full variant="secondary" onClick={() => onEdit?.(sub)}>
            <Pencil size={14} /> Edit subscription
          </Button>
          <div style={{ marginTop: 8 }}>
            <Button full variant="ghost" onClick={() => setConfirming(true)} style={{ color: 'var(--danger)' }}>
              <Trash2 size={14} /> Delete subscription
            </Button>
          </div>

          {confirming && (
            <div style={{
              marginTop: 14, padding: 14, background: 'color-mix(in oklch, var(--danger) 6%, transparent)',
              border: '1px solid color-mix(in oklch, var(--danger) 18%, transparent)', borderRadius: 'var(--r-2)',
            }}>
              <p style={{ fontSize: 13, marginBottom: 10 }}>
                Delete <b>{sub.name}</b>? This cannot be undone.
              </p>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <Button size="sm" variant="secondary" onClick={() => setConfirming(false)}>Keep it</Button>
                <Button size="sm" variant="danger" onClick={() => onDelete?.(sub)}>Delete</Button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
