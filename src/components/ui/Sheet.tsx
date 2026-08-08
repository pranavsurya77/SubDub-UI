import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: number;
}

export function Sheet({ open, onClose, title, children, footer, width = 440 }: Props) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <aside className="sheet" style={{ width: `min(${width}px, 100%)` }} role="dialog" aria-modal="true">
        <header>
          <h2 style={{ fontSize: 14 }}>{title}</h2>
          <button className="btn ghost icon size-sm" onClick={onClose} aria-label="Close panel">
            <X size={16} />
          </button>
        </header>
        <div className="body">{children}</div>
        {footer && <div className="foot">{footer}</div>}
      </aside>
    </>
  );
}
