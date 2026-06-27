import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';
import { colors, surfaces } from '../tokens';

interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Optional header bar rendered on the panel surface. */
  title?: ReactNode;
  subtitle?: ReactNode;
  /** Slot rendered on the right side of the header bar. */
  action?: ReactNode;
}

/** Bordered brutalist surface, optionally with a titled header bar. */
export function Card({ title, subtitle, action, className, children, style, ...props }: CardProps) {
  return (
    <div
      className={cn('border-2', className)}
      style={{ ...surfaces.card, ...style }}
      {...props}
    >
      {title && (
        <div
          className="flex items-center justify-between p-5 border-b-2"
          style={surfaces.panel}
        >
          <div>
            <h2 className="text-sm font-bold tracking-widest" style={{ color: colors.fg }}>
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs tracking-widest mt-1" style={{ color: colors.muted }}>
                {subtitle}
              </p>
            )}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}
