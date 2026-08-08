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

const futureDate = (days: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
};

const SAMPLE_SUBSCRIPTIONS: Subscription[] = [
  { _id: 'sample-1', name: 'Spotify',  price: 10.99, currency: 'USD', frequency: 'monthly', category: 'entertainment', paymentMethod: '•••• 4242', plan: 'Family',  status: 'active', startDate: '2025-05-04', renewalDate: futureDate(12) },
  { _id: 'sample-2', name: 'Figma',    price: 15,    currency: 'USD', frequency: 'monthly', category: 'productivity',  paymentMethod: '•••• 8821', plan: 'Professional', status: 'active', startDate: '2025-01-18', renewalDate: futureDate(4) },
  { _id: 'sample-3', name: 'Notion',   price: 96,    currency: 'USD', frequency: 'yearly',  category: 'productivity',  paymentMethod: 'Direct debit', plan: 'Plus', status: 'active', startDate: '2024-11-12', renewalDate: futureDate(45) },
  { _id: 'sample-4', name: 'Netflix',  price: 17.99, currency: 'USD', frequency: 'monthly', category: 'entertainment', paymentMethod: '•••• 2048', plan: 'Standard', status: 'active', startDate: '2024-08-22', renewalDate: futureDate(20) },
  { _id: 'sample-5', name: 'GitHub',   price: 4,     currency: 'USD', frequency: 'monthly', category: 'productivity',  paymentMethod: '•••• 7821', plan: 'Team', status: 'active', startDate: '2025-02-01', renewalDate: futureDate(28) },
  { _id: 'sample-6', name: 'LinkedIn', price: 239.88, currency: 'USD', frequency: 'yearly',  category: 'productivity',  paymentMethod: '•••• 4242', plan: 'Career', status: 'cancelled', startDate: '2024-09-14', renewalDate: null },
];

export function SubscriptionsProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [usedSample, setUsedSample] = useState(false);

  const load = useCallback(async () => {
    if (!user?._id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<Subscription[]>(`/subscriptions/user/${user._id}`);
      setSubscriptions(Array.isArray(data) ? data : []);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to load subscriptions');
      setError(error);
      if (!usedSample) {
        setSubscriptions(SAMPLE_SUBSCRIPTIONS);
        setUsedSample(true);
      }
    } finally {
      setLoading(false);
    }
  }, [user, usedSample]);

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
