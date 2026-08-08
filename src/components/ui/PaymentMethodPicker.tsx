import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Check, Plus, CreditCard, X } from 'lucide-react';
import { usePaymentMethods } from '../../context/PaymentContext.jsx';
import { BrandIcon } from '../brand/BrandIcon.jsx';
import { Button } from './Button.jsx';
import { Field } from './Field.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { maskPaymentDetail } from '../../lib/format.js';
import { brandColor } from '../../lib/brandLogos.js';
import type { PaymentMethod } from '../../context/PaymentContext.jsx';

interface Props {
  value?: string;
  onChange: (label: string) => void;
  placeholder?: string;
}

const BRAND_OPTIONS: Array<{ value: string; label: string; type: PaymentMethod['type'] }> = [
  { value: 'visa', label: 'Visa', type: 'credit' },
  { value: 'mastercard', label: 'Mastercard', type: 'credit' },
  { value: 'amex', label: 'American Express', type: 'credit' },
  { value: 'rupay', label: 'RuPay', type: 'credit' },
  { value: 'paypal', label: 'PayPal', type: 'paypal' },
  { value: 'applepay', label: 'Apple Pay', type: 'credit' },
  { value: 'googlepay', label: 'Google Pay', type: 'credit' },
  { value: 'phonepe', label: 'PhonePe', type: 'upi' },
  { value: 'gpay', label: 'GPay (UPI)', type: 'upi' },
  { value: 'paytm', label: 'Paytm UPI', type: 'upi' },
  { value: 'upi', label: 'Other UPI', type: 'upi' },
  { value: 'hdfc', label: 'HDFC Bank', type: 'bank' },
  { value: 'icici', label: 'ICICI Bank', type: 'bank' },
  { value: 'sbi', label: 'SBI', type: 'bank' },
  { value: 'axis', label: 'Axis Bank', type: 'bank' },
  { value: 'bitcoin', label: 'Bitcoin', type: 'crypto' },
  { value: 'ethereum', label: 'Ethereum', type: 'crypto' },
  { value: 'other', label: 'Other', type: 'other' },
];

export function PaymentMethodPicker({ value, onChange, placeholder = 'Select a payment method' }: Props) {
  const { methods, verified, add, requestOTP, verifyOTP } = usePaymentMethods();
  const [open, setOpen] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const toast = useToast();

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const selected = methods.find(m => m.label === value);
  const display = selected
    ? selected
    : (value ? { _id: '__none__', type: 'other' as const, label: value, brand: 'other', isDefault: false } as PaymentMethod : null);

  return (
    <div className="pm-picker" ref={ref}>
      <button type="button" className="pm-trigger" onClick={() => setOpen(!open)}>
        {display ? (
          <PaymentRow method={display} compact />
        ) : (
          <span className="pm-placeholder"><CreditCard size={16} /> {placeholder}</span>
        )}
        <ChevronDown size={14} style={{ color: 'var(--muted)' }} />
      </button>
      {open && (
        <div className="pm-menu rise-sm">
          {methods.length > 0 && (
            <>
              <div className="pm-section-label">Saved methods</div>
              {methods.map(m => (
                <button
                  type="button"
                  key={m._id}
                  className={`pm-option ${m.label === value ? 'active' : ''}`}
                  onClick={() => { onChange(m.label); setOpen(false); }}
                >
                  <PaymentRow method={m} />
                  {m.label === value && <Check size={14} />}
                </button>
              ))}
              <div className="pm-divider" />
            </>
          )}
          <button type="button" className="pm-option pm-add" onClick={() => { setOpen(false); setShowAdd(true); }}>
            <span className="pm-add-icon"><Plus size={14} /></span>
            <span>Add a new payment method</span>
          </button>
        </div>
      )}
      {showAdd && (
        <AddPaymentMethodDialog
          onClose={() => setShowAdd(false)}
          onAdded={(m) => { onChange(m.label); setShowAdd(false); }}
          verified={verified}
          requestOTP={requestOTP}
          verifyOTP={verifyOTP}
          add={add}
          toast={toast}
        />
      )}
    </div>
  );
}

function PaymentRow({ method, compact = false }: { method: PaymentMethod; compact?: boolean }) {
  const last4 = method.last4 || (method.upiId ? method.upiId.split('@')[0] : null);
  return (
    <div className="pm-row">
      <BrandIcon name={method.brand} size={26} rounded={6} colored />
      <div className="pm-row-meta">
        <div className="pm-row-label">{method.label}</div>
        {!compact && (
          <div className="pm-row-sub">
            {method.type.toUpperCase()} · {method.brand}
            {last4 ? ` · •••• ${last4}` : ''}
          </div>
        )}
      </div>
    </div>
  );
}

function AddPaymentMethodDialog({ onClose, onAdded, verified, requestOTP, verifyOTP, add, toast }: {
  onClose: () => void;
  onAdded: (m: PaymentMethod) => void;
  verified: boolean;
  requestOTP: () => Promise<void>;
  verifyOTP: (otp: string) => Promise<void>;
  add: (m: Omit<PaymentMethod, '_id' | 'createdAt'>) => Promise<PaymentMethod>;
  toast: { success: (m: string) => void; danger: (m: string) => void; info: (m: string) => void };
}) {
  const [form, setForm] = useState({
    type: 'credit' as PaymentMethod['type'],
    brand: 'visa',
    label: 'Personal Visa',
    last4: '',
    holderName: '',
    expiry: '',
    upiId: '',
    bankName: '',
  });
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'form' | 'otp'>(verified ? 'form' : 'otp');
  const [otpRequested, setOtpRequested] = useState(verified);
  const [busy, setBusy] = useState(false);
  const brandInfo = BRAND_OPTIONS.find(b => b.value === form.brand);

  const set = <K extends keyof typeof form>(key: K) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [key]: e.target.value });

  const requestOtp = async () => {
    setBusy(true);
    try {
      await requestOTP();
      setOtpRequested(true);
      setStep('otp');
      toast.info('OTP sent to your email.');
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Failed to send OTP');
    } finally { setBusy(false); }
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await verifyOTP(otp);
      setStep('form');
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'OTP verification failed');
    } finally { setBusy(false); }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.label) { toast.danger('Give this method a label'); return; }
    setBusy(true);
    try {
      const payload: Omit<PaymentMethod, '_id' | 'createdAt'> = {
        type: brandInfo?.type || 'other',
        label: form.label,
        brand: form.brand,
        last4: form.last4 ? form.last4.replace(/\D/g, '').slice(-4) : undefined,
        holderName: form.holderName || undefined,
        expiry: form.expiry || undefined,
        upiId: form.upiId || undefined,
        bankName: form.bankName || undefined,
        isDefault: false,
      };
      const created = await add(payload);
      toast.success('Payment method added');
      onAdded(created);
    } catch (err) {
      toast.danger(err instanceof Error ? err.message : 'Failed to add');
    } finally { setBusy(false); }
  };

  return (
    <div className="scrim" onClick={onClose}>
      <div className="pm-dialog rise-sm" onClick={(e) => e.stopPropagation()}>
        <div className="pm-dialog-head">
          <h2>{step === 'otp' ? 'Verify it’s you' : 'Add payment method'}</h2>
          <button className="btn ghost icon size-sm" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>
        {step === 'otp' ? (
          <form onSubmit={verify} className="pm-dialog-body">
            <p className="muted" style={{ fontSize: 13 }}>
              For your security, we need to verify with a 6-digit code sent to your email. This is asked once per session.
            </p>
            <Field
              label="6-digit code"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="123456"
              required
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button type="button" className="plain-link" onClick={requestOtp} disabled={busy}>
                {otpRequested ? 'Resend code' : 'Send code'}
              </button>
              <div className="row gap-2">
                <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
                <Button type="submit" variant="primary" disabled={busy || otp.length !== 6}>Verify</Button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={submit} className="pm-dialog-body">
            <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <Field
                label="Brand"
                as="select"
                value={form.brand}
                onChange={(e) => {
                  const b = BRAND_OPTIONS.find(x => x.value === e.target.value);
                  setForm({ ...form, brand: e.target.value, type: b?.type || 'other' });
                }}
                options={BRAND_OPTIONS.map(b => ({ value: b.value, label: b.label }))}
              />
              <Field label="Label" value={form.label} onChange={set('label')} placeholder="e.g. Personal Visa" required />
            </div>
            {brandInfo?.type === 'upi' ? (
              <Field label="UPI ID" value={form.upiId} onChange={set('upiId')} placeholder="yourname@upi" />
            ) : brandInfo?.type === 'bank' ? (
              <Field label="Account holder" value={form.holderName} onChange={set('holderName')} placeholder="Asha Patel" />
            ) : (
              <>
                <Field label="Cardholder name" value={form.holderName} onChange={set('holderName')} placeholder="Asha Patel" />
                <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <Field label="Card number" value={form.last4 ? `•••• •••• •••• ${form.last4}` : ''} onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(-4);
                    setForm({ ...form, last4: digits });
                  }} placeholder="•••• •••• •••• 1234" inputMode="numeric" />
                  <Field label="Expiry" value={form.expiry} onChange={set('expiry')} placeholder="MM/YY" maxLength={5} />
                </div>
              </>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
              <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
              <Button type="submit" variant="primary" disabled={busy}>Save method</Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export { BRAND_OPTIONS };
export const __testing = { maskPaymentDetail, brandColor };
