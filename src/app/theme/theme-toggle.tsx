import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/app/theme/theme-provider';
import { Button } from '@/ui-elements';
import { useIntl } from 'react-intl';

export function ThemeToggle() {
  const intl = useIntl();
  const { mode, cycle } = useTheme();
  const Icon = mode === 'light' ? Sun : mode === 'dark' ? Moon : Monitor;
  const label =
    mode === 'light'
      ? intl.formatMessage({ defaultMessage: 'LIGHT' })
      : mode === 'dark'
        ? intl.formatMessage({ defaultMessage: 'DARK' })
        : intl.formatMessage({ defaultMessage: 'AUTO' });

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={cycle}
      title={intl.formatMessage({ defaultMessage: 'Theme: {theme} — click to change' }, { theme: label })}
    >
      <Icon className="h-4 w-4" />
      <span className="text-xs font-bold tracking-widest">{label}</span>
    </Button>
  );
}
