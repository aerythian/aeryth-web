import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/shared/utils/cn';
import { colors } from '../tokens';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 border-2 font-bold tracking-widest uppercase transition-all duration-100 disabled:opacity-50 disabled:cursor-not-allowed',
  {
    variants: {
      variant: {
        accent: '',
        ghost: '',
      },
      size: {
        sm: 'px-3 py-2 text-xs',
        md: 'px-4 py-2.5 text-xs',
        lg: 'w-full py-3 text-xs',
      },
    },
    defaultVariants: { variant: 'accent', size: 'md' },
  },
);

const variantStyle = {
  accent: { backgroundColor: colors.accent, borderColor: colors.accent, color: colors.bg },
  ghost: { backgroundColor: colors.bg, borderColor: colors.border, color: colors.fg },
} as const;

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

/** Brutalist button. `variant` swaps between the accent CTA and a ghost outline. */
export function Button({ className, variant = 'accent', size, style, ...props }: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      style={{ ...variantStyle[variant ?? 'accent'], ...style }}
      {...props}
    />
  );
}
