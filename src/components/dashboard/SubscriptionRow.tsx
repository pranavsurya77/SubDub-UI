import { ChevronRight } from 'lucide-react';
import { BrandIcon } from '../brand/BrandIcon.jsx';
import { daysLeft, money, shortFrequency, title } from '../../lib/format.js';
import { Status } from '../ui/Status.jsx';
import type { Subscription } from '../../lib/types.js';

interface Props {
  sub: Subscription;
  onClick?: () => void;
  showStatus?: boolean;
}

export function SubscriptionRow({ sub, onClick, showStatus = false }: Props) {
  const days = daysLeft(sub.renewalDate);
  return (
    <div className={`sub-row ${onClick ? 'clickable' : ''}`} onClick={onClick} role={onClick ? 'button' : undefined}>
      <BrandIcon name={sub.name} category={sub.category} size={36} colored />
      <div className="meta">
        <b>{sub.name}{sub.plan ? <span className="muted" style={{ fontWeight: 500 }}> · {sub.plan}</span> : null}</b>
        <small>
          {title(sub.category)}{sub.plan ? '' : ` · ${title(sub.frequency)}`}
          {sub.renewalDate && days !== null && (
            <> · <span style={{ color: days <= 3 ? 'var(--danger)' : days <= 7 ? 'var(--warning)' : 'var(--muted)' }}>
              {days === 0 ? 'renews today' : `in ${days} day${days === 1 ? '' : 's'}`}
            </span></>
          )}
        </small>
      </div>
      <div className="amount">
        {showStatus && <div style={{ marginBottom: 4, display: 'flex', justifyContent: 'flex-end' }}><Status status={sub.status} /></div>}
        <b>{money(sub.price, sub.currency)}</b>
        <small>{shortFrequency(sub.frequency)}</small>
      </div>
      {onClick && <span className="chev"><ChevronRight size={16} /></span>}
    </div>
  );
}
