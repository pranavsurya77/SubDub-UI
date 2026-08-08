import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Shield } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell.jsx';
import { Topbar } from '../components/layout/Topbar.jsx';
import { Avatar } from '../components/ui/Avatar.jsx';
import { Status } from '../components/ui/Status.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/api.js';
import { formatDate } from '../lib/format.js';
import type { User } from '../lib/types.js';

export function AdminPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let alive = true;
    api.get<User[]>('/users')
      .then(data => { if (alive) setUsers(Array.isArray(data) ? data : []); })
      .catch(err => { if (alive) setError(err instanceof Error ? err.message : 'Failed to load'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const onNavigate = (id: string) => navigate(`/${id}`);

  if (user?.role !== 'admin') {
    return (
      <AppShell user={user} active="users" onNavigate={onNavigate} onLogout={() => { logout(); navigate('/'); }}>
        <div className="empty" style={{ padding: 80 }}>
          <div className="empty-icon"><Shield size={20} /></div>
          <h2>Admin only</h2>
          <p>This area is reserved for administrators. You don't have access.</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell user={user} active="users" onNavigate={onNavigate} onLogout={() => { logout(); navigate('/'); }}>
      <Topbar kicker="Admin" title="Users" description={`${users.length} registered users.`} />

      {error && (
        <div className="form-error" style={{ marginBottom: 16 }}>
          <AlertCircle size={14} /> {error}
        </div>
      )}

      <div className="table">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {loading && Array.from({ length: 5 }).map((_, i) => (
              <tr key={i}>
                <td colSpan={5}><div className="skeleton" style={{ height: 20 }} /></td>
              </tr>
            ))}
            {!loading && users.map(u => (
              <tr key={u._id}>
                <td>
                  <span className="row-name">
                    <Avatar user={u} size="sm" />
                    <span><b>{u.name}</b></span>
                  </span>
                </td>
                <td>@{u.username}</td>
                <td className="muted">{u.email}</td>
                <td><Status status={u.role === 'admin' ? 'active' : 'cancelled'} /></td>
                <td className="muted">{formatDate(u.createdAt ?? null)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && users.length === 0 && !error && (
          <div className="table-empty">No users found.</div>
        )}
      </div>
    </AppShell>
  );
}
