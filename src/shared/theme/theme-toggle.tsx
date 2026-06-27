import { Moon, Sun } from 'lucide-react';
import { colors } from '@/design-system';
import { useTheme } from './theme-provider';

/** Light/dark switch button, wired to the ThemeProvider. */
export function ThemeToggle() {
  const { theme, toggle } = useTheme();

  return (
    <button
      onClick={toggle}
      className="flex items-center gap-2 px-3 py-2 border-2 transition-all duration-100"
      style={{ backgroundColor: colors.bg, borderColor: colors.border, color: colors.fg }}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? (
        <>
          <Sun className="h-4 w-4" />
          <span className="text-xs font-bold tracking-widest">LIGHT</span>
        </>
      ) : (
        <>
          <Moon className="h-4 w-4" />
          <span className="text-xs font-bold tracking-widest">DARK</span>
        </>
      )}
    </button>
  );
}
