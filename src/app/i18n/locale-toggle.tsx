import { Languages } from 'lucide-react';
import { useIntl } from 'react-intl';
import { Button } from '@/ui-elements';
import { useLocale } from './locale-context';

export function LocaleToggle() {
  const intl = useIntl();
  const { locale, setLocale } = useLocale();
  const next = locale === 'en' ? 'fr' : 'en';
  const label = intl.formatMessage(
    { defaultMessage: 'Change language to {language}', description: 'Accessible label for the language switcher' },
    { language: next === 'fr' ? 'Français' : 'English' },
  );

  return (
    <Button variant="ghost" size="sm" onClick={() => setLocale(next)} title={label} aria-label={label}>
      <Languages className="h-4 w-4" />
      <span className="text-xs font-bold tracking-widest">{locale.toUpperCase()}</span>
    </Button>
  );
}
