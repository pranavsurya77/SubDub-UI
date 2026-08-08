import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from './AuthContext.jsx';

export type PaymentMethodType = 'credit' | 'debit' | 'upi' | 'paypal' | 'bank' | 'crypto' | 'other';

export interface PaymentMethod {
  _id: string;
  type: PaymentMethodType;
  label: string;
  brand: string;
  last4?: string;
  holderName?: string;
  expiry?: string;
  upiId?: string;
  bankName?: string;
  notes?: string;
  isDefault: boolean;
  createdAt?: string;
}

interface PaymentContextValue {
  methods: PaymentMethod[];
  loading: boolean;
  error: Error | null;
  verified: boolean;
  refresh: () => Promise<void>;
  add: (m: Omit<PaymentMethod, '_id' | 'createdAt'>) => Promise<PaymentMethod>;
  update: (id: string, patch: Partial<PaymentMethod>) => Promise<PaymentMethod>;
  remove: (id: string) => Promise<void>;
  requestOTP: () => Promise<void>;
  verifyOTP: (otp: string) => Promise<void>;
}

const PaymentContext = createContext<PaymentContextValue | null>(null);

export function PaymentProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [verified, setVerified] = useState(false);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    setError(null);
    try {
      const list = await api.get<PaymentMethod[]>('/payment-methods');
      setMethods(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load payment methods'));
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      void refresh();
      api.get<{ verified: boolean }>('/payment-methods/status')
        .then(s => setVerified(Boolean(s?.verified)))
        .catch(() => setVerified(false));
    } else {
      setMethods([]);
      setVerified(false);
    }
  }, [isAuthenticated, refresh]);

  const add = useCallback(async (m: Omit<PaymentMethod, '_id' | 'createdAt'>) => {
    const created = await api.post<PaymentMethod>('/payment-methods', m);
    setMethods(prev => [created, ...prev]);
    return created;
  }, []);

  const update = useCallback(async (id: string, patch: Partial<PaymentMethod>) => {
    const updated = await api.put<PaymentMethod>(`/payment-methods/${id}`, patch);
    setMethods(prev => prev.map(m => (m._id === id ? updated : m)));
    return updated;
  }, []);

  const remove = useCallback(async (id: string) => {
    await api.del(`/payment-methods/${id}`);
    setMethods(prev => prev.filter(m => m._id !== id));
  }, []);

  const requestOTP = useCallback(async () => {
    await api.post('/payment-methods/request-otp');
  }, []);

  const verifyOTP = useCallback(async (otp: string) => {
    await api.post('/payment-methods/verify-otp', { otp });
    setVerified(true);
  }, []);

  const value = useMemo<PaymentContextValue>(() => ({
    methods, loading, error, verified, refresh, add, update, remove, requestOTP, verifyOTP,
  }), [methods, loading, error, verified, refresh, add, update, remove, requestOTP, verifyOTP]);

  return <PaymentContext.Provider value={value}>{children}</PaymentContext.Provider>;
}

export const usePaymentMethods = (): PaymentContextValue => {
  const ctx = useContext(PaymentContext);
  if (!ctx) throw new Error('usePaymentMethods must be used inside <PaymentProvider>');
  return ctx;
};
