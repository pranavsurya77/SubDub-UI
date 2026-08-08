import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'brand' | 'secondary' | 'ghost' | 'danger' | 'lite';
type Size = 'sm' | 'md' | 'lg';

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  variant?: Variant;
  size?: Size;
  icon?: boolean;
  full?: boolean;
  className?: string;
  children?: ReactNode;
}

const VARIANT_CLASS: Record<Variant, string> = {
  primary: 'primary',
  brand: 'brand',
  secondary: 'secondary',
  ghost: 'ghost',
  danger: 'danger',
  lite: 'lite',
};
const SIZE_CLASS: Record<Size, string> = { sm: 'size-sm', md: '', lg: 'size-lg' };

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = 'primary', size = 'md', icon = false, full = false, className = '', children, ...rest },
  ref,
) {
  const classes = [
    'btn',
    VARIANT_CLASS[variant],
    SIZE_CLASS[size],
    icon ? 'icon' : '',
    full ? 'full' : '',
    className,
  ].filter(Boolean).join(' ');
  return (
    <button ref={ref} className={classes} {...rest}>
      {children}
    </button>
  );
});
