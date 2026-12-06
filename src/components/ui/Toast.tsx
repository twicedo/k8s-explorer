import { memo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { cn } from '../../utils/helpers';

interface ToastProps {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message?: string;
  duration?: number;
  onClose: (id: string) => void;
}

const icons = {
  info: Info,
  success: CheckCircle,
  warning: AlertCircle,
  error: AlertCircle,
};

const colors = {
  info: 'accent-blue',
  success: 'accent-green',
  warning: 'accent-yellow',
  error: 'accent-red',
};

export const Toast = memo(function Toast({ id, type, title, message, duration = 5000, onClose }: ToastProps) {
  const reduced = useReducedMotion();
  const Icon = icons[type];
  const color = colors[type];

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => onClose(id), duration);
      return () => clearTimeout(timer);
    }
  }, [id, duration, onClose]);

  return (
    <AnimatePresence>
      <motion.div
        className={cn(
          'flex items-start gap-3 p-4 glass rounded-lg border shadow-xl min-w-[300px] max-w-md',
          `border-${color}/30`
        )}
        initial={{ opacity: 0, x: 300, scale: 0.95 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: 300, scale: 0.95 }}
        transition={reduced ? { duration: 0 } : { duration: 0.2, ease: [0.19, 1, 0.22, 1] }}
      >
        <div className={cn('flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center', `bg-${color}/20`)}>
          <Icon className={cn('w-4 h-4', `text-${color}`)} />
        </div>

        <div className="flex-1 min-w-0">
          <h4 className="text-body font-medium text-fg-primary">{title}</h4>
          {message && (
            <p className="text-body-sm text-fg-secondary mt-1">{message}</p>
          )}
        </div>

        <button
          onClick={() => onClose(id)}
          className="flex-shrink-0 p-1 text-fg-muted hover:text-fg-primary transition-colors rounded"
        >
          <X className="w-4 h-4" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
});

Toast.displayName = 'Toast';

export function ToastContainer() {
  const { toasts } = useUIStore();
  const { removeToast } = useUIStore();

  return (
    <AnimatePresence>
      <div className="fixed bottom-4 right-4 z-[var(--z-toast)] flex flex-col gap-2 pointer-events-none">
        {toasts.map(toast => (
          <div key={toast.id} className="pointer-events-auto">
            <Toast
              id={toast.id}
              type={toast.type}
              title={toast.title}
              message={toast.message}
              duration={toast.duration}
              onClose={removeToast}
            />
          </div>
        ))}
      </div>
    </AnimatePresence>
  );
}