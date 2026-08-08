import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from './AuthContext.jsx';
import type { Subscription } from '../lib/types.js';

interface SubscriptionsContextValue {
  subscriptions: Subscription[];
  loading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
  add: (sub: Subscription) => void;
  update: (id: string, patch: Partial<Subscription>) => void;
  remove: (id: string) => void;
}

const SubscriptionsContext = createContext<SubscriptionsContextValue | null>(null);

export function SubscriptionsProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const load = useCallback(async () => {
    if (!user?._id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<Subscription[]>(`/subscriptions/user/${user._id}`);
      setSubscriptions(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load subscriptions'));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (isAuthenticated) void load();
    else setSubscriptions([]);
  }, [isAuthenticated, load]);

  const add = useCallback((sub: Subscription) => {
    setSubscriptions(list => [sub, ...list]);
  }, []);

  const update = useCallback((id: string, patch: Partial<Subscription>) => {
    setSubscriptions(list => list.map(item => (item._id === id ? { ...item, ...patch } : item)));
  }, []);

  const remove = useCallback((id: string) => {
    setSubscriptions(list => list.filter(item => item._id !== id));
  }, []);

  const value = useMemo<SubscriptionsContextValue>(() => ({
    subscriptions,
    loading,
    error,
    refresh: load,
    add,
    update,
    remove,
  }), [subscriptions, loading, error, load, add, update, remove]);

  return <SubscriptionsContext.Provider value={value}>{children}</SubscriptionsContext.Provider>;
}

export const useSubscriptions = (): SubscriptionsContextValue => {
  const ctx = useContext(SubscriptionsContext);
  if (!ctx) throw new Error('useSubscriptions must be used inside <SubscriptionsProvider>');
  return ctx;
};
