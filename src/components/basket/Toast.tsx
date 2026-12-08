import { useEffect, useCallback, useRef } from 'react';
import { useToast } from '../../store/toastContext';
import { CheckCircle2, X } from 'lucide-react';

interface ToastItemProps {
  toast: ReturnType<typeof useToast>['toasts'][number];
  dismiss: (id: string) => void;
}

export function ToastItem({ toast, dismiss }: ToastItemProps) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startDismiss = useCallback(() => {
    timer.current = setTimeout(() => dismiss(toast.id), toast.dismissAfter ?? 5000);
  }, [toast.id, toast.dismissAfter, dismiss]);

  useEffect(() => {
    startDismiss();
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [startDismiss]);

  const handleUndo = useCallback(() => {
    toast.action?.onClick();
    dismiss(toast.id);
  }, [toast.action, dismiss, toast.id]);

  return (
    <div
      className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex w-full max-w-xs items-center gap-3 rounded-2xl border border-white/50 dark:border-gray-700/60 bg-white dark:bg-gray-900 px-4 py-3 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200"
    >
      <div className="flex w-8 h-8 items-center justify-center rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400">
        <CheckCircle2 className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{toast.title}</p>
        {toast.description && (
          <p className="text-xs text-gray-500 dark:text-gray-400">{toast.description}</p>
        )}
      </div>
      <div className="flex items-center gap-2">
        {toast.action && (
          <button
            type="button"
            onClick={handleUndo}
            className="text-xs underline underline-offset-2 hover:text-brand-600 dark:hover:text-brand-400 text-gray-500 dark:text-gray-400"
          >
            {toast.action.label}
          </button>
        )}
        <button
          type="button"
          aria-label="Fermer"
          onClick={() => dismiss(toast.id)}
          className="w-6 h-6 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center text-gray-400"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function ToastContainer() {
  const { toasts, dismiss } = useToast();
  return (
    <div className="pointer-events-none fixed z-50 top-0 left-0 w-full h-full">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} dismiss={dismiss} />
      ))}
    </div>
  );
}

export function useAddToBasketToast() {
  const { show } = useToast();
  return (name: string, size: string, _price: number, onUndo: () => void) => {
    show({
      title: 'Ajouté ✓',
      description: `${name} — Taille ${size}`,
      action: { label: 'Annuler', onClick: onUndo },
      dismissAfter: 5000,
    });
  };
}
