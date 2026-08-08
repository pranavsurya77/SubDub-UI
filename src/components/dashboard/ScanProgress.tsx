import { useScan } from '../../context/ScanContext.jsx';
import { Check, AlertCircle, RefreshCw } from 'lucide-react';
import { useEffect } from 'react';

export function ScanProgress() {
  const { scan, refresh } = useScan();
  const pct = scan.total ? Math.min(100, Math.round((scan.processed / scan.total) * 100)) : (scan.status === 'scanning' ? 50 : 100);

  useEffect(() => {
    if (scan.status === 'scanning') {
      const t = setInterval(() => { void refresh(); }, 2000);
      return () => clearInterval(t);
    }
    return undefined;
  }, [scan.status, refresh]);

  if (scan.status === 'idle') return null;

  if (scan.status === 'scanning') {
    return (
      <div className="scan-banner rise-sm" style={{ marginBottom: 14 }}>
        <span className="pulse" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
          <b style={{ fontSize: 13 }}>Scanning your inbox in the background…</b>
          <div className="progress brand">
            <i style={{ width: `${pct}%` }} />
          </div>
        </div>
        <span className="meta">{scan.processed} {scan.total ? `of ${scan.total}` : ''} · {scan.imported} new</span>
      </div>
    );
  }
  if (scan.status === 'done') {
    return (
      <div className="banner brand rise-sm" style={{ marginBottom: 14 }}>
        <Check size={16} />
        <div style={{ flex: 1 }}>
          <b>Scan complete.</b>{' '}
          <span className="meta">
            {scan.imported > 0 ? `${scan.imported} new transaction${scan.imported === 1 ? '' : 's'} imported. Review suggestions in Settings → Gmail.` : 'No new transactions found.'}
          </span>
        </div>
        <a href="/settings" style={{ color: 'inherit', fontWeight: 600, fontSize: 12, textDecoration: 'underline' }}>Open</a>
      </div>
    );
  }
  if (scan.status === 'error') {
    return (
      <div className="banner rise-sm" style={{ marginBottom: 14, background: 'color-mix(in oklch, var(--danger) 8%, transparent)', borderColor: 'color-mix(in oklch, var(--danger) 20%, transparent)', color: 'var(--danger)' }}>
        <AlertCircle size={16} />
        <div style={{ flex: 1 }}><b>Scan failed.</b> <span className="meta">{scan.error ?? 'Try again in a moment.'}</span></div>
        <button onClick={() => void refresh()} className="plain-link" style={{ color: 'inherit', fontWeight: 600, fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <RefreshCw size={12} /> Retry
        </button>
      </div>
    );
  }
  return null;
}
