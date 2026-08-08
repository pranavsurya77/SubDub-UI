import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from './AuthContext.jsx';
import type { GmailScanStatus } from '../lib/types.js';

export interface ScanState {
  status: 'idle' | 'scanning' | 'done' | 'error';
  processed: number;
  imported: number;
  total?: number;
  error?: string;
  startedAt?: string;
}

interface ScanContextValue {
  scan: ScanState;
  startScan: () => Promise<void>;
  refresh: () => Promise<void>;
}

const ScanContext = createContext<ScanContextValue | null>(null);

const IDLE: ScanState = { status: 'idle', processed: 0, imported: 0 };

export function ScanProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [scan, setScan] = useState<ScanState>(IDLE);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const data = await api.get<GmailScanStatus>('/gmail/scan/status');
      if (data.status === 'idle') {
        setScan(IDLE);
        stopPolling();
        return;
      }
      const progress = (data.progress as { processed: number; imported: number; total?: number } | undefined) ?? undefined;
      setScan({
        status: data.status,
        processed: progress?.processed ?? 0,
        imported: progress?.imported ?? 0,
        total: progress?.total,
        error: data.status === 'error' ? 'Scan failed' : undefined,
      });
      if (data.status === 'done' || data.status === 'error') {
        stopPolling();
      }
    } catch {
      setScan(IDLE);
      stopPolling();
    }
  }, [isAuthenticated, stopPolling]);

  const startScan = useCallback(async () => {
    setScan({ status: 'scanning', processed: 0, imported: 0, startedAt: new Date().toISOString() });
    try {
      await api.post('/gmail/scan');
      stopPolling();
      pollRef.current = setInterval(() => { void refresh(); }, 1500);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to start scan';
      setScan({ status: 'error', processed: 0, imported: 0, error: message });
    }
  }, [refresh, stopPolling]);

  useEffect(() => {
    if (isAuthenticated) void refresh();
    return () => stopPolling();
  }, [isAuthenticated, refresh, stopPolling]);

  const value = useMemo<ScanContextValue>(() => ({ scan, startScan, refresh }), [scan, startScan, refresh]);

  return <ScanContext.Provider value={value}>{children}</ScanContext.Provider>;
}

export const useScan = (): ScanContextValue => {
  const ctx = useContext(ScanContext);
  if (!ctx) throw new Error('useScan must be used inside <ScanProvider>');
  return ctx;
};
