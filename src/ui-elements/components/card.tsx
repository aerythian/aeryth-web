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
    <div className={cn('border-4', className)} style={{ ...surfaces.card, ...style }} {...props}>
      {title && (
        <div className="flex items-start justify-between gap-8 p-6 md:p-8 border-b-4" style={surfaces.panel}>
          <div>
            <h2 className="text-xl md:text-3xl font-bold tracking-[-0.05em] border-0 pb-0" style={{ color: colors.fg }}>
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
