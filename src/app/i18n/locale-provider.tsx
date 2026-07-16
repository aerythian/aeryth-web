import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { IntlProvider, type MessageFormatElement } from 'react-intl';
import en from './generated/en.json';
import fr from './generated/fr.json';
import { LocaleContext, type AppLocale } from './locale-context';

const STORAGE_KEY = 'aeryth-locale';
const catalogs: Record<AppLocale, Record<string, MessageFormatElement[]>> = { en, fr };

function resolveInitialLocale(): AppLocale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'fr') return stored;
  } catch {
    // Storage can be unavailable in hardened browser contexts.
  }
  return navigator.languages.some((locale) => locale.toLowerCase().startsWith('fr')) ? 'fr' : 'en';
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<AppLocale>(resolveInitialLocale);

  const setLocale = (next: AppLocale) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // The in-memory preference still works for this session.
    }
    setLocaleState(next);
  };

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo(() => ({ locale, setLocale }), [locale]);

  return (
    <LocaleContext.Provider value={value}>
      <IntlProvider locale={locale} defaultLocale="en" messages={catalogs[locale]}>
        {children}
      </IntlProvider>
    </LocaleContext.Provider>
  );
}
