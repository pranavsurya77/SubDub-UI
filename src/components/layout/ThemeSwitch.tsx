import { useTheme } from '../../context/ThemeContext.jsx';
import { Moon, Sun } from 'lucide-react';

interface Props {
  onDark?: boolean;
}

export function ThemeSwitch({ onDark = false }: Props) {
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      className={`theme-switch-single ${onDark ? 'on-dark' : ''}`}
      onClick={toggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      {isDark ? <Sun size={14} /> : <Moon size={14} />}
    </button>
  );
}
