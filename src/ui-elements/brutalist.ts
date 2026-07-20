/** Shared brutalist inline-style tokens, matching the existing front (CSS vars in globals.css). */
import type { CSSProperties } from 'react';

export const card: CSSProperties = {
  backgroundColor: 'var(--brutalist-bg)',
  borderColor: 'var(--brutalist-border)',
};

export const grid: CSSProperties = {
  backgroundColor: 'var(--brutalist-grid)',
  borderColor: 'var(--brutalist-border)',
};

export const field: CSSProperties = {
  backgroundColor: 'var(--brutalist-bg)',
  color: 'var(--brutalist-fg)',
  borderColor: 'var(--brutalist-border)',
};

export const accentBtn: CSSProperties = {
  backgroundColor: 'var(--brutalist-accent)',
  borderColor: 'var(--brutalist-accent)',
  color: 'var(--brutalist-bg)',
};

export const ghostBtn: CSSProperties = {
  backgroundColor: 'var(--brutalist-bg)',
  borderColor: 'var(--brutalist-border)',
  color: 'var(--brutalist-fg)',
};

export const DANGER = 'var(--brutalist-fg)';
export const OK = 'var(--brutalist-muted)';
