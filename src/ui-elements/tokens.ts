import type { CSSProperties } from 'react';

/**
 * Typed brutalist theme tokens. These mirror the CSS custom properties declared
 * in `styles/globals.css` so TypeScript code references one source of truth
 * instead of sprinkling raw `var(--brutalist-*)` strings everywhere.
 */
export const colors = {
  bg: 'var(--brutalist-bg)',
  fg: 'var(--brutalist-fg)',
  accent: 'var(--brutalist-accent)',
  grid: 'var(--brutalist-grid)',
  border: 'var(--brutalist-border)',
  muted: 'var(--brutalist-muted)',
} as const;

/** Status is communicated by label, weight and pattern; never by hue. */
export const status = {
  danger: 'var(--brutalist-fg)',
  ok: 'var(--brutalist-muted)',
  warn: 'var(--brutalist-mono-fg)',
} as const;

/** Ready-made inline-style fragments for the most common surfaces. */
export const surfaces = {
  card: {
    backgroundColor: colors.bg,
    borderColor: colors.border,
  },
  panel: {
    backgroundColor: colors.grid,
    borderColor: colors.border,
  },
  field: {
    backgroundColor: colors.bg,
    color: colors.fg,
    borderColor: colors.border,
  },
} satisfies Record<string, CSSProperties>;
