import { forwardRef, useId, useState } from 'react';
import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface FieldBase {
  label?: string;
  hint?: string;
  required?: boolean;
  suffix?: ReactNode;
  children?: ReactNode;
}

type FieldInputProps = FieldBase & Omit<InputHTMLAttributes<HTMLInputElement>, 'required' | 'children'> & {
  as?: 'input';
};
type FieldSelectProps = FieldBase & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'required' | 'children'> & {
  as: 'select';
  options: { value: string; label: string }[];
};
type FieldTextareaProps = FieldBase & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'required' | 'children'> & {
  as: 'textarea';
  rows?: number;
};

type FieldProps = FieldInputProps | FieldSelectProps | FieldTextareaProps;

export const Field = forwardRef<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement, FieldProps>(
  function Field(props, ref) {
    const id = useId();
    const { label, hint, required, suffix, children } = props;
    return (
      <label className="field" htmlFor={id}>
        {label && (
          <span>
            {label}
            {required && <span style={{ color: 'var(--danger)', marginLeft: 2 }}>*</span>}
          </span>
        )}
        <div style={{ position: 'relative' }}>
          {props.as === 'textarea' ? (
            <textarea
              id={id}
              ref={ref as React.Ref<HTMLTextAreaElement>}
              value={(props as FieldTextareaProps).value}
              onChange={props.onChange}
              placeholder={props.placeholder}
              required={required}
              rows={(props as FieldTextareaProps).rows ?? 3}
              {...(props as TextareaHTMLAttributes<HTMLTextAreaElement>)}
            />
          ) : props.as === 'select' ? (
            <select
              id={id}
              ref={ref as React.Ref<HTMLSelectElement>}
              value={(props as FieldSelectProps).value}
              onChange={props.onChange}
              required={required}
              {...(props as SelectHTMLAttributes<HTMLSelectElement>)}
            >
              {props.options.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          ) : (
            <input
              id={id}
              ref={ref as React.Ref<HTMLInputElement>}
              type={(props as FieldInputProps).type || 'text'}
              value={(props as FieldInputProps).value}
              onChange={props.onChange}
              placeholder={props.placeholder}
              required={required}
              min={(props as FieldInputProps).min}
              step={(props as FieldInputProps).step}
              max={(props as FieldInputProps).max}
              {...(props as InputHTMLAttributes<HTMLInputElement>)}
            />
          )}
          {children}
        </div>
        {hint && <span className="hint">{hint}</span>}
        {suffix && <span className="hint" style={{ marginTop: 4 }}>{suffix}</span>}
      </label>
    );
  },
);

interface PasswordFieldProps {
  label?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
}

export function PasswordField({ label = 'Password', value, onChange, placeholder, required }: PasswordFieldProps) {
  const [show, setShow] = useState(false);
  return (
    <label className="field">
      <span>
        {label}
        {required && <span style={{ color: 'var(--danger)', marginLeft: 2 }}>*</span>}
      </span>
      <div style={{ position: 'relative' }}>
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          autoComplete="current-password"
        />
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); setShow(!show); }}
          aria-label={show ? 'Hide password' : 'Show password'}
          style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }}
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </label>
  );
}
