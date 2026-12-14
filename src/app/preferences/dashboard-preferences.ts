import { useSyncExternalStore } from 'react';

export const dashboardPeriods = [7, 30, 90] as const;
type DashboardPreferences = { days: (typeof dashboardPeriods)[number]; showAlerts: boolean };
const storageKey = 'aeryth-dashboard-preferences';
const defaults: DashboardPreferences = { days: 30, showAlerts: true };
const listeners = new Set<() => void>();

function readPreferences(): DashboardPreferences {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) ?? '{}') as Partial<DashboardPreferences> | null;
    return {
      days: dashboardPeriods.find((days) => days === stored?.days) ?? defaults.days,
      showAlerts: typeof stored?.showAlerts === 'boolean' ? stored.showAlerts : defaults.showAlerts,
    };
  } catch {
    return defaults;
  }
}

let preferences = readPreferences();
const notify = () => listeners.forEach((listener) => listener());

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== storageKey && event.key !== null) return;
    preferences = readPreferences();
    notify();
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useDashboardPreferences() {
  return useSyncExternalStore(subscribe, () => preferences);
}

export function updateDashboardPreferences(changes: Partial<DashboardPreferences>) {
  preferences = { ...preferences, ...changes };
  try {
    localStorage.setItem(storageKey, JSON.stringify(preferences));
  } catch {
    // The active tab can still use the preference when storage is disabled.
  }
  notify();
}
