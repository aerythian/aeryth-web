import { createContext, use, useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

type Theme = 'light' | 'dark';
/** What the user picked. 'system' = follow the OS live (the default). */
export type ThemeMode = 'system' | Theme;

interface ThemeContextValue {
  /** The user's selection (may be 'system'). */
  mode: ThemeMode;
  /** The actual theme applied to the document ('light' | 'dark'). */
  theme: Theme;
  setMode: (mode: ThemeMode) => void;
  /** Cycle light → dark → system → light, for a single-button toggle. */
  cycle: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = 'theme';
const MEDIA = '(prefers-color-scheme: dark)';

function readMode(): ThemeMode {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'dark';
}

function systemTheme(): Theme {
  return window.matchMedia(MEDIA).matches ? 'dark' : 'light';
}

function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.style.colorScheme = theme;
}

const NEXT: Record<ThemeMode, ThemeMode> = {
  light: 'dark',
  dark: 'system',
  system: 'light',
};

/**
 * Owns the active theme and reflects it onto <html data-theme>.
 *
 * Defaults to the command center's dark canvas. System and light remain
 * available and system mode tracks the OS preference in real
 * time (responds to OS light/dark switches while the app is open). Picking
 * 'light' or 'dark' pins the choice in localStorage; 'system' resumes tracking.
 */
export function ThemeProvider({ children }: PropsWithChildren) {
  const [mode, setModeState] = useState<ThemeMode>(readMode);
  const [system, setSystem] = useState<Theme>(systemTheme);

  const theme: Theme = mode === 'system' ? system : mode;

  // Reflect the resolved theme onto the document.
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Track OS preference changes live (matters only while mode === 'system').
  useEffect(() => {
    const mql = window.matchMedia(MEDIA);
    const onChange = (e: MediaQueryListEvent) => setSystem(e.matches ? 'dark' : 'light');
    mql.addEventListener('change', onChange);
    // Re-sync in case the OS changed before this effect attached.
    setSystem(mql.matches ? 'dark' : 'light');
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    localStorage.setItem(STORAGE_KEY, next);
    setModeState(next);
  }, []);

  const cycle = useCallback(() => setMode(NEXT[readMode()]), [setMode]);

  const value = useMemo(() => ({ mode, theme, setMode, cycle }), [mode, theme, setMode, cycle]);

  return <ThemeContext value={value}>{children}</ThemeContext>;
}

export function useTheme(): ThemeContextValue {
  const ctx = use(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}
