import { useEffect, useState } from 'react';
import { Mail, X, Check, AlertCircle, RefreshCw } from 'lucide-react';
import { api, apiBase } from '../../lib/api.js';
import { Button } from '../ui/Button.jsx';
import { BrandIcon } from '../brand/BrandIcon.jsx';
import { money, shortFrequency, title } from '../../lib/format.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useSubscriptions } from '../../context/SubscriptionsContext.jsx';
import { useScan } from '../../context/ScanContext.jsx';
import type { DetectedSubscription, GmailStatus } from '../../lib/types.js';

export function GmailPanel() {
  const [status, setStatus] = useState<GmailStatus | null>(null);
  const [suggestions, setSuggestions] = useState<DetectedSubscription[]>([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  const { theme } = useTheme();
  const dark = theme === 'dark';
  const { add } = useSubscriptions();
  const { scan, startScan, refresh } = useScan();

  const load = async () => {
    try {
      const data = await api.get<GmailStatus>('/gmail/status');
      setStatus(data);
      if (data?.connected) {
        const list = await api.get<DetectedSubscription[]>('/gmail/detected');
        setSuggestions(Array.isArray(list) ? list : []);
      } else {
        setSuggestions([]);
      }
    } catch {
      setStatus({ connected: false });
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const connect = () => { window.location.href = `${apiBase}/google/connect`; };
  const disconnect = async () => {
    try {
      await api.post('/google/disconnect');
      setStatus({ connected: false });
      setSuggestions([]);
      toast.success('Gmail disconnected');
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Failed to disconnect');
    }
  };
  const dismiss = async (id: string) => {
    try { await api.del(`/gmail/detected/${id}`); } catch { /* ignore */ }
    setSuggestions(prev => prev.filter(item => item._id !== id));
  };
  const confirm = async (item: DetectedSubscription) => {
    try {
      const created = await api.post(`/gmail/detected/${item._id}/confirm`, { category: item.category });
      add(created as never);
      setSuggestions(prev => prev.filter(s => s._id !== item._id));
      toast.success(`${item.name} added to your subscriptions`);
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Failed to add');
    }
  };

  if (loading) {
    return <div className="skeleton" style={{ height: 120 }} />;
  }

  const connected = status?.connected;
  const isScanning = scan.status === 'scanning';
  const progressPct = scan.total ? Math.min(100, (scan.processed / scan.total) * 100) : (isScanning ? 50 : 0);

  return (
    <div className="stack gap-3">
      {isScanning && (
        <div className="scan-banner">
          <span className="pulse" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
            <b style={{ fontSize: 13 }}>Scanning your inbox…</b>
            <div className="progress brand">
              <i style={{ width: `${progressPct}%` }} />
            </div>
          </div>
          <span className="meta">{scan.processed} of {scan.total ?? '…'} · {scan.imported} new</span>
        </div>
      )}
      {scan.status === 'done' && scan.imported > 0 && (
        <div className="banner brand">
          <Check size={16} />
          <div style={{ flex: 1 }}>
            <b>Scan complete.</b> <span className="meta">{scan.imported} new transaction{scan.imported === 1 ? '' : 's'} imported.</span>
          </div>
        </div>
      )}
      {scan.status === 'error' && (
        <div className="banner" style={{ background: 'color-mix(in oklch, var(--danger) 8%, transparent)', borderColor: 'color-mix(in oklch, var(--danger) 20%, transparent)', color: 'var(--danger)' }}>
          <AlertCircle size={16} />
          <div style={{ flex: 1 }}><b>Scan failed.</b> <span className="meta">{scan.error ?? 'Try again in a moment.'}</span></div>
        </div>
      )}

      <div className="panel-section">
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <div className="iconbox lg" style={{ background: 'var(--brand-50)', color: 'var(--brand-700)' }}>
            <Mail size={20} />
          </div>
          <div className="meta">
            <b>{connected ? `Connected as ${status?.account?.email}` : 'Connect Gmail'}</b>
            <small>
              {connected
                ? 'SubDub can scan your inbox for receipts and renewal emails in the background.'
                : 'Scan your inbox for recurring receipts and import them as subscriptions.'}
            </small>
          </div>
          {connected ? (
            <div className="row gap-2">
              <Button variant="primary" onClick={startScan} disabled={isScanning}>
                <RefreshCw size={15} className={isScanning ? 'spin' : ''} />
                {isScanning ? 'Scanning…' : 'Scan inbox'}
              </Button>
              <Button variant="secondary" size="sm" onClick={disconnect}>Disconnect</Button>
            </div>
          ) : (
            <Button variant="primary" onClick={connect}>
              <Mail size={15} /> Connect Gmail
            </Button>
          )}
        </div>
      </div>

      {connected && suggestions.length > 0 && (
        <div className="panel-section">
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <div className="meta">
              <b>Suggested subscriptions</b>
              <small>These came up as repeating charges in your inbox. Add the ones that look right.</small>
            </div>
          </div>
          <div className="suggestion-list" style={{ marginTop: 4 }}>
            {suggestions.map(item => (
              <div className="item" key={item._id} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: 12,
                border: '1px solid var(--line)', borderRadius: 'var(--r-2)', background: 'var(--surface)',
              }}>
                <BrandIcon name={item.name} category={item.category} size={36} colored dark={dark} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b style={{ fontSize: 13 }}>{item.name}</b>
                  <small style={{ display: 'block', color: 'var(--muted)', fontSize: 11, marginTop: 2 }}>
                    {title(item.category)} · {title(item.frequency)} · {item.confidence}% confidence
                  </small>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <b style={{ display: 'block', fontSize: 13 }}>{money(item.amount, item.currency)}</b>
                  <small style={{ color: 'var(--muted)', fontSize: 11 }}>{shortFrequency(item.frequency)}</small>
                </div>
                <div className="row gap-2">
                  <Button size="sm" variant="primary" onClick={() => confirm(item)}>Add</Button>
                  <Button size="sm" variant="ghost" icon onClick={() => dismiss(item._id)} aria-label="Dismiss">
                    <X size={14} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {connected && suggestions.length === 0 && scan.status === 'idle' && (
        <div className="panel-section" style={{ textAlign: 'center', padding: 32 }}>
          <p className="muted" style={{ fontSize: 13 }}>
            No recurring charges detected yet. Run a scan to look through your recent receipts.
          </p>
        </div>
      )}
    </div>
  );
}
