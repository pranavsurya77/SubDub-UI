import { LogOut, X } from 'lucide-react';
import type { SVGProps, ReactElement } from 'react';
import { BrandMark } from '../brand/BrandMark.jsx';
import { Avatar } from '../ui/Avatar.jsx';
import { ThemeSwitch } from './ThemeSwitch.jsx';
import type { User } from '../../lib/types.js';

type IconRenderer = (props: SVGProps<SVGSVGElement>) => ReactElement;

const ICONS: Record<string, IconRenderer> = {
  home:      (p) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/></svg>,
  subs:      (p) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>,
  renewals:  (p) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>,
  reminders: (p) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>,
  analytics: (p) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M3 3v18h18"/><path d="m7 14 4-4 4 3 5-6"/></svg>,
  settings:  (p) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>,
  users:     (p) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/></svg>,
};

interface NavItem {
  id: string;
  label: string;
  icon: string;
}

interface SidebarProps {
  active: string;
  onNavigate: (id: string) => void;
  onLogout: () => void;
  user: User | null;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ active, onNavigate, onLogout, user, collapsed, onToggleCollapse }: SidebarProps) {
  const items: NavItem[] = [
    { id: 'dashboard',     label: 'Home',          icon: 'home' },
    { id: 'subscriptions', label: 'Subscriptions', icon: 'subs' },
    { id: 'reminders',     label: 'Reminders',     icon: 'reminders' },
    { id: 'renewals',      label: 'Calendar',      icon: 'renewals' },
    { id: 'analytics',     label: 'Insights',      icon: 'analytics' },
  ];
  const secondary: NavItem[] = [];
  if (user?.role === 'admin') secondary.push({ id: 'users', label: 'Users', icon: 'users' });
  secondary.push({ id: 'settings', label: 'Settings', icon: 'settings' });

  return (
    <aside className="sidebar">
      <div className="side-head">
        <button
          type="button"
          className="brand-toggle"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          <BrandMark size="sm" onDark />
        </button>
        <button
          className="collapse-btn"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          <svg className="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
      </div>
      <nav>
        <div className="nav-section">Workspace</div>
        {items.map(item => <NavLink key={item.id} item={item} active={active === item.id} onClick={() => onNavigate(item.id)} />)}
        <div className="nav-section">Account</div>
        {secondary.map(item => <NavLink key={item.id} item={item} active={active === item.id} onClick={() => onNavigate(item.id)} />)}
      </nav>
      <div className="side-foot">
        <Avatar user={user} />
        <div className="info">
          <b>{user?.name || 'You'}</b>
          <small>@{user?.username || 'user'}</small>
        </div>
        <ThemeSwitch onDark />
        <button className="logout-btn" onClick={onLogout} aria-label="Sign out" title="Sign out">
          <LogOut size={14} />
        </button>
      </div>
    </aside>
  );
}

function NavLink({ item, active, onClick }: { item: NavItem; active: boolean; onClick: () => void }) {
  const Icon = ICONS[item.icon] || ICONS.home;
  return (
    <button className={`nav-item ${active ? 'active' : ''}`} onClick={onClick}>
      <span className="nav-icon"><Icon /></span>
      <span className="label-text">{item.label}</span>
    </button>
  );
}

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  active: string;
  onNavigate: (id: string) => void;
  onLogout: () => void;
  user: User | null;
}

export function MobileDrawer({ open, onClose, active, onNavigate, onLogout, user }: DrawerProps) {
  if (!open) return null;
  const items: NavItem[] = [
    { id: 'dashboard',     label: 'Home',          icon: 'home' },
    { id: 'subscriptions', label: 'Subscriptions', icon: 'subs' },
    { id: 'reminders',     label: 'Reminders',     icon: 'reminders' },
    { id: 'renewals',      label: 'Calendar',      icon: 'renewals' },
    { id: 'analytics',     label: 'Insights',      icon: 'analytics' },
  ];
  if (user?.role === 'admin') items.push({ id: 'users', label: 'Users', icon: 'users' });
  items.push({ id: 'settings', label: 'Settings', icon: 'settings' });
  return (
    <div className="drawer">
      <div className="scrim" onClick={onClose} />
      <aside className="panel">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 4px 18px' }}>
          <BrandMark size="sm" onDark />
          <button
            onClick={onClose}
            aria-label="Close menu"
            style={{ width: 28, height: 28, borderRadius: 6, display: 'grid', placeItems: 'center', color: 'var(--sidebar-muted)', border: '1px solid var(--sidebar-line)', background: 'transparent' }}
          >
            <X size={14} />
          </button>
        </div>
        <nav>
          {items.map(item => {
            const Icon = ICONS[item.icon] || ICONS.home;
            return (
              <button
                key={item.id}
                className={`nav-item ${active === item.id ? 'active' : ''}`}
                onClick={() => { onNavigate(item.id); onClose(); }}
              >
                <span className="nav-icon"><Icon /></span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="side-foot">
          <Avatar user={user} />
          <div className="info">
            <b>{user?.name || 'You'}</b>
            <small>@{user?.username || 'user'}</small>
          </div>
          <button className="logout-btn" onClick={() => { onLogout(); onClose(); }} aria-label="Sign out">
            <LogOut size={14} />
          </button>
        </div>
      </aside>
    </div>
  );
}

const TAB_ITEMS: { id: string; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Home', icon: 'home' },
  { id: 'subscriptions', label: 'Subs', icon: 'subs' },
  { id: 'reminders', label: 'Reminders', icon: 'reminders' },
  { id: 'renewals', label: 'Cal', icon: 'renewals' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

export function MobileTabBar({ active, onNavigate }: { active: string; onNavigate: (id: string) => void }) {
  return (
    <nav className="mobile-tab-bar" role="tablist">
      {TAB_ITEMS.map(item => {
        const Icon = ICONS[item.icon] || ICONS.home;
        return (
          <button key={item.id} className={active === item.id ? 'active' : ''} onClick={() => onNavigate(item.id)}>
            <span className="nav-icon"><Icon /></span>
            <small>{item.label}</small>
          </button>
        );
      })}
    </nav>
  );
}
