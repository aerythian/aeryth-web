import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/shared/utils/cn';
import { colors } from '../tokens';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

/** Brutalist text field with an optional caps label. */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, label, id, style, ...props },
  ref,
) {
  return (
    <div className="space-y-2">
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-bold tracking-widest"
          style={{ color: colors.muted }}
        >
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        className={cn('w-full px-3 py-2 border-2 focus:outline-none', className)}
        style={{ backgroundColor: colors.bg, color: colors.fg, borderColor: colors.border, ...style }}
        {...props}
      />
    </div>
  );
});
