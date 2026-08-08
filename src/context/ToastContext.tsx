import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Check, AlertCircle, Info, X } from 'lucide-react';

type ToastKind = 'default' | 'success' | 'danger' | 'info';
interface Toast {
  id: number;
  message: string;
  kind: ToastKind;
  duration: number;
}

interface ToastContextValue {
  push: (message: string, opts?: { kind?: ToastKind; duration?: number }) => number;
  dismiss: (id: number) => void;
  success: (message: string, opts?: { duration?: number }) => number;
  danger:  (message: string, opts?: { duration?: number }) => number;
  info:    (message: string, opts?: { duration?: number }) => number;
}

const ToastContext = createContext<ToastContextValue | null>(null);
let counter = 0;

const ICONS: Record<ToastKind, typeof Check> = {
  default: Info,
  success: Check,
  danger:  AlertCircle,
  info:    Info,
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: number) => {
    setToasts(list => list.filter(t => t.id !== id));
    const handle = timers.current.get(id);
    if (handle) {
      clearTimeout(handle);
      timers.current.delete(id);
    }
  }, []);

  const push = useCallback((message: string, opts: { kind?: ToastKind; duration?: number } = {}) => {
    const id = ++counter;
    const t: Toast = { id, kind: opts.kind || 'default', duration: opts.duration ?? 3500, message };
    setToasts(list => [...list, t]);
    timers.current.set(id, setTimeout(() => dismiss(id), t.duration));
    return id;
  }, [dismiss]);

  const value = useMemo<ToastContextValue>(() => ({
    push,
    dismiss,
    success: (message, opts) => push(message, { kind: 'success', ...(opts || {}) }),
    danger:  (message, opts) => push(message, { kind: 'danger',  ...(opts || {}) }),
    info:    (message, opts) => push(message, { kind: 'info',    ...(opts || {}) }),
  }), [push, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-host" role="status" aria-live="polite">
        {toasts.map(t => {
          const Icon = ICONS[t.kind] || ICONS.default;
          return (
            <div className={`toast ${t.kind}`} key={t.id}>
              <Icon size={16} />
              <span>{t.message}</span>
              <button onClick={() => dismiss(t.id)} aria-label="Dismiss notification">
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = (): ToastContextValue => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
};
