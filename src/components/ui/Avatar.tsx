import { initials } from '../../lib/format.js';
import type { User } from '../../lib/types.js';

interface Props {
  user?: Pick<User, 'name' | 'username' | 'avatar'> | null;
  size?: 'sm' | 'md' | 'lg';
}

export function Avatar({ user, size = 'md' }: Props) {
  const sizeClass = size === 'lg' ? 'lg' : size === 'sm' ? 'xs' : '';
  const name = user?.name || user?.username || '';
  if (user?.avatar) {
    return (
      <div className={`avatar ${sizeClass}`}>
        <img src={user.avatar} alt={name || 'avatar'} />
      </div>
    );
  }
  return <div className={`avatar ${sizeClass}`} aria-label={name}>{initials(name)}</div>;
}
