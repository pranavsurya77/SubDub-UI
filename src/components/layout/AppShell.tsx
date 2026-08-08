import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Menu } from 'lucide-react';
import { Sidebar, MobileDrawer, MobileTabBar } from './Sidebar.jsx';
import { BrandMark } from '../brand/BrandMark.jsx';
import { Button } from '../ui/Button.jsx';
import type { User } from '../../lib/types.js';

interface Props {
  user: User | null;
  active: string;
  onNavigate: (id: string) => void;
  onLogout: () => void;
  children: ReactNode;
}

export function AppShell({ user, active, onNavigate, onLogout, children }: Props) {
  const [collapsed, setCollapsed] = useState<boolean>(() => localStorage.getItem('subdub.sidebar.collapsed') === 'true');
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    localStorage.setItem('subdub.sidebar.collapsed', String(collapsed));
  }, [collapsed]);

  return (
    <div className="shell" data-collapsed={collapsed}>
      <Sidebar
        user={user}
        active={active}
        onNavigate={onNavigate}
        onLogout={onLogout}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(c => !c)}
      />
      <div className="main">
        <div className="mobile-bar">
          <BrandMark size="sm" />
          <Button variant="secondary" size="sm" icon onClick={() => setDrawer(true)} aria-label="Open menu">
            <Menu size={16} />
          </Button>
        </div>
        <main className="main-content">{children}</main>
        <MobileTabBar active={active} onNavigate={onNavigate} />
      </div>
      <MobileDrawer
        open={drawer}
        onClose={() => setDrawer(false)}
        user={user}
        active={active}
        onNavigate={onNavigate}
        onLogout={onLogout}
      />
    </div>
  );
}
