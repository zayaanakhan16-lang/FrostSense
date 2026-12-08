import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';

type ToastTone = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  title: string;
  message?: string;
  tone: ToastTone;
}

interface ToastApi {
  push: (toast: Omit<ToastItem, 'id'>) => void;
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const TONE = {
  success: {
    icon: CheckCircle2,
    ring: 'border-emerald-200',
    iconColor: 'text-safe',
    bar: 'bg-safe',
  },
  error: {
    icon: TriangleAlert,
    ring: 'border-red-200',
    iconColor: 'text-critical',
    bar: 'bg-critical',
  },
  info: {
    icon: Info,
    ring: 'border-sky-200',
    iconColor: 'text-accent-blue',
    bar: 'bg-accent-blue',
  },
} as const;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef<Record<string, number>>({});

  const dismiss = useCallback((id: string) => {
    setToasts((list) => list.filter((toast) => toast.id !== id));
    window.clearTimeout(timers.current[id]);
    delete timers.current[id];
  }, []);

  const push = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = crypto.randomUUID();
      setToasts((list) => [...list.slice(-2), { ...toast, id }]);
      timers.current[id] = window.setTimeout(() => dismiss(id), 6000);
    },
    [dismiss],
  );

  const api = useMemo<ToastApi>(
    () => ({
      push,
      success: (title, message) => push({ title, message, tone: 'success' }),
      error: (title, message) => push({ title, message, tone: 'error' }),
      info: (title, message) => push({ title, message, tone: 'info' }),
    }),
    [push],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-[74px] z-[80] flex flex-col items-center gap-2 px-3">
        <AnimatePresence>
          {toasts.map((toast) => {
            const tone = TONE[toast.tone];
            const Icon = tone.icon;
            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: -12, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.18 }}
                className={`pointer-events-auto flex w-full max-w-md items-start gap-3 overflow-hidden rounded-xl border bg-white p-3 shadow-float ${tone.ring}`}
                role="status"
              >
                <span className={`mt-0.5 h-full w-1 shrink-0 self-stretch rounded-full ${tone.bar}`} />
                <Icon size={18} className={`mt-0.5 shrink-0 ${tone.iconColor}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-ink">{toast.title}</p>
                  {toast.message && (
                    <p className="mt-0.5 text-[12px] leading-snug text-ink-2">{toast.message}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(toast.id)}
                  className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-ink"
                  aria-label="Dismiss notification"
                >
                  <X size={14} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
