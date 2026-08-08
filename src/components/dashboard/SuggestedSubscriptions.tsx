import { useEffect, useState } from 'react';
import { Sparkles, Check, X } from 'lucide-react';
import { api } from '../../lib/api.js';
import { Button } from '../ui/Button.jsx';
import { BrandIcon } from '../brand/BrandIcon.jsx';
import { money, shortFrequency, title } from '../../lib/format.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useSubscriptions } from '../../context/SubscriptionsContext.jsx';
import { useScan } from '../../context/ScanContext.jsx';
import type { DetectedSubscription } from '../../lib/types.js';

export function SuggestedSubscriptions() {
  const [items, setItems] = useState<DetectedSubscription[]>([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  const { theme } = useTheme();
  const dark = theme === 'dark';
  const { add } = useSubscriptions();
  const { scan } = useScan();

  const fetchSuggestions = async () => {
    try {
      const data = await api.get<DetectedSubscription[]>('/gmail/detected');
      setItems(Array.isArray(data) ? data : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchSuggestions();
  }, [scan.status]);

  const dismiss = async (id: string) => {
    try {
      await api.del(`/gmail/detected/${id}`);
      setItems(prev => prev.filter(item => item._id !== id));
      toast.success('Suggestion dismissed');
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Failed to dismiss');
    }
  };

  const confirm = async (item: DetectedSubscription) => {
    try {
      const created = await api.post(`/gmail/detected/${item._id}/confirm`, { category: item.category });
      add(created as never);
      setItems(prev => prev.filter(s => s._id !== item._id));
      toast.success(`${item.name} added to your subscriptions`);
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Failed to add');
    }
  };

  if (loading || items.length === 0) return null;

  return (
    <div className="card rise" style={{ marginBottom: 20, border: '1px solid var(--brand-300)', background: dark ? 'rgba(79, 70, 229, 0.08)' : 'var(--brand-50)' }}>
      <div className="card-head" style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ padding: 6, borderRadius: 8, background: 'var(--brand-500)', color: '#fff', display: 'flex', alignItems: 'center' }}>
            <Sparkles size={16} />
          </div>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: 'var(--ink)' }}>
              Detected Subscriptions ({items.length})
            </h3>
            <small style={{ color: 'var(--muted)', fontSize: 12 }}>
              We found recurring payments from your connected Gmail. Review and add them to your dashboard.
            </small>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
        {items.map(item => (
          <div
            key={item._id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: 12,
              borderRadius: 'var(--r-2)',
              background: 'var(--surface)',
              border: '1px solid var(--line)',
              boxShadow: 'var(--shadow-1)',
            }}
          >
            <BrandIcon name={item.name} category={item.category} size={40} colored dark={dark} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <b style={{ display: 'block', fontSize: 13, color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {item.name}
              </b>
              <small style={{ display: 'block', color: 'var(--muted)', fontSize: 11, marginTop: 2 }}>
                {title(item.category)} · {title(item.frequency)} · {item.confidence}% match
              </small>
            </div>
            <div style={{ textAlign: 'right' }}>
              <b style={{ display: 'block', fontSize: 13, color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }}>
                {money(item.amount, item.currency)}
              </b>
              <small style={{ color: 'var(--muted)', fontSize: 11 }}>{shortFrequency(item.frequency)}</small>
            </div>
            <div style={{ display: 'flex', gap: 4 }}>
              <Button size="sm" variant="primary" onClick={() => confirm(item)}>
                <Check size={14} /> Add
              </Button>
              <Button size="sm" variant="ghost" icon onClick={() => dismiss(item._id)} aria-label="Dismiss">
                <X size={14} />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
