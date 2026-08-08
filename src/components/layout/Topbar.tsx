import { Plus, Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '../ui/Button.jsx';
import { BrandMark } from '../brand/BrandMark.jsx';

interface TopbarProps {
  title: string;
  kicker?: string;
  description?: string;
  actions?: ReactNode;
  onAdd?: () => void;
  addLabel?: string;
  onMenu?: () => void;
  rightSlot?: ReactNode;
  search?: string;
  setSearch?: (v: string) => void;
  compact?: boolean;
}

export function Topbar({ title, kicker, description, actions, onAdd, addLabel = 'Add subscription', rightSlot }: TopbarProps) {
  return (
    <div className="topbar">
      <div className="title-block">
        {kicker && <div className="kicker">{kicker}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      <div className="actions">
        {rightSlot}
        {actions}
        {onAdd && (
          <Button onClick={onAdd} variant="primary">
            <Plus size={15} />
            {addLabel}
          </Button>
        )}
      </div>
    </div>
  );
}

interface SearchFieldProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}

export function SearchField({ value, onChange, placeholder = 'Search' }: SearchFieldProps) {
  return (
    <div className="search" style={{ position: 'relative' }}>
      <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-2)', pointerEvents: 'none' }} />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ paddingLeft: 36 }}
      />
    </div>
  );
}
