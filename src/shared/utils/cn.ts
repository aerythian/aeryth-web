import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merge class names with Tailwind conflict resolution. Combines clsx (flatten + filter) with twMerge (resolve Tailwind conflicts).
 * @example cn('px-4', isActive && 'bg-blue-500', 'w-1/2', variant === 'full' && 'w-full') → intelligently picks the last width class */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
