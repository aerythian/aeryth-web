import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle, type LucideIcon } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import { colors, status } from '../tokens';
import { useIntl } from 'react-intl';

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface ToastOptions {
  /** Secondary line under the title. */
  description?: ReactNode;
  /** Auto-dismiss delay in ms. 0 / Infinity keeps it until dismissed. */
  duration?: number;
}

interface ToastRecord extends ToastOptions {
  id: number;
  variant: ToastVariant;
  title: ReactNode;
}

interface ToastApi {
  /** Generic entry point. Returns the toast id (for manual dismiss). */
  toast: (variant: ToastVariant, title: ReactNode, opts?: ToastOptions) => number;
  success: (title: ReactNode, opts?: ToastOptions) => number;
  error: (title: ReactNode, opts?: ToastOptions) => number;
  info: (title: ReactNode, opts?: ToastOptions) => number;
  warning: (title: ReactNode, opts?: ToastOptions) => number;
  dismiss: (id: number) => void;
}

const VARIANTS: Record<ToastVariant, { color: string; Icon: LucideIcon }> = {
  success: { color: status.ok, Icon: CheckCircle2 },
  error: { color: status.danger, Icon: XCircle },
  warning: { color: status.warn, Icon: AlertTriangle },
  info: { color: colors.accent, Icon: Info },
};

/** Errors linger longer; the rest auto-clear quickly. */
const DEFAULT_DURATION: Record<ToastVariant, number> = {
  success: 4000,
  info: 4000,
  warning: 6000,
  error: 8000,
};

const ToastContext = createContext<ToastApi | null>(null);

/**
 * Brutalist toast notifications with four states (success / error / info /
 * warning). Wrap the app once in <ToastProvider>, then trigger from anywhere:
 *
 *   const toast = useToast();
 *   toast.success('Workspace created');
 *   toast.error('Save failed', { description: err.message });
 */
export function ToastProvider({ children }: PropsWithChildren) {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const seq = useRef(0);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id));
    const handle = timers.current.get(id);
    if (handle) {
      clearTimeout(handle);
      timers.current.delete(id);
    }
  }, []);

  const push = useCallback(
    (variant: ToastVariant, title: ReactNode, opts?: ToastOptions): number => {
      const id = ++seq.current;
      const duration = opts?.duration ?? DEFAULT_DURATION[variant];
      setToasts((list) => [...list, { id, variant, title, description: opts?.description, duration }]);
      if (duration && Number.isFinite(duration)) {
        timers.current.set(
          id,
          setTimeout(() => dismiss(id), duration),
        );
      }
      return id;
    },
    [dismiss],
  );

  const api = useMemo<ToastApi>(
    () => ({
      toast: push,
      success: (title, opts) => push('success', title, opts),
      error: (title, opts) => push('error', title, opts),
      info: (title, opts) => push('info', title, opts),
      warning: (title, opts) => push('warning', title, opts),
      dismiss,
    }),
    [push, dismiss],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a ToastProvider');
  return ctx;
}

function ToastViewport({ toasts, onDismiss }: { toasts: ToastRecord[]; onDismiss: (id: number) => void }) {
  const intl = useIntl();
  return (
    <div
      role="region"
      aria-label={intl.formatMessage({ defaultMessage: 'Notifications' })}
      className="fixed top-4 right-4 z-[100] flex w-[min(92vw,380px)] flex-col gap-3"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <ToastCard key={t.id} toast={t} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastCard({ toast, onDismiss }: { toast: ToastRecord; onDismiss: (id: number) => void }) {
  const intl = useIntl();
  const { color, Icon } = VARIANTS[toast.variant];
  const label =
    toast.variant === 'success'
      ? intl.formatMessage({ defaultMessage: 'SUCCESS' })
      : toast.variant === 'error'
        ? intl.formatMessage({ defaultMessage: 'ERROR' })
        : toast.variant === 'warning'
          ? intl.formatMessage({ defaultMessage: 'WARNING' })
          : intl.formatMessage({ defaultMessage: 'INFO' });
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.15 }}
      role={toast.variant === 'error' ? 'alert' : 'status'}
      aria-live={toast.variant === 'error' ? 'assertive' : 'polite'}
      className="flex items-start gap-3 border p-4"
      style={{ backgroundColor: colors.bg, borderColor: colors.border }}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" style={{ color }} aria-hidden />
      <div className="min-w-0 flex-1">
        <div className="text-xs font-bold uppercase tracking-widest" style={{ color }}>
          {label}
        </div>
        <div className="mt-1 text-sm font-bold" style={{ color: colors.fg }}>
          {toast.title}
        </div>
        {toast.description && (
          <div className="mt-1 text-xs leading-relaxed" style={{ color: colors.muted }}>
            {toast.description}
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label={intl.formatMessage({ defaultMessage: 'Dismiss notification' })}
        className={cn('shrink-0 transition-opacity hover:opacity-60')}
        style={{ color: colors.muted }}
      >
        <X className="h-4 w-4" />
      </button>
    </motion.div>
  );
}
