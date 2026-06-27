import type { HTMLAttributes } from 'react';
import { cn } from '@/shared/utils/cn';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  accent?: boolean;
}

/** Small caps tag. `accent` fills it with the theme accent. */
export function Badge({ accent, className, ...props }: BadgeProps) {
  return (
    <span
      className={cn('brutalist-badge', accent && 'brutalist-badge-accent', className)}
      {...props}
    />
  );
}
