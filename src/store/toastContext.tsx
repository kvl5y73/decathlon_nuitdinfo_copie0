import { createContext, useContext, useCallback, useEffect, useRef, useState } from 'react';

export interface Toast {
  id: string;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
  dismissAfter?: number;
}

const ToastContext = createContext<{
  toasts: Toast[];
  show: (toast: Omit<Toast, 'id'>) => string;
  dismiss: (id: string) => void;
} | null>(null);

let nextId = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());


  const clearTimer = useCallback((id: string) => {
    const t = timers.current.get(id);
    if (t) clearTimeout(t);
    timers.current.delete(id);
  }, []);

  useEffect(() => {
    for (const t of toasts) {
      if (t.dismissAfter && t.dismissAfter > 0) {
        clearTimer(t.id);
        timers.current.set(t.id, setTimeout(() => dismiss(t.id), t.dismissAfter));
      } else {
        clearTimer(t.id);
      }
    }
  }, [toasts]);

  const show = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = String(++nextId);
    setToasts((prev) => [...prev, { ...toast, id }]);
    return id;
  }, []);

  const dismiss = useCallback((id: string) => {
    clearTimer(id);
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, [clearTimer]);

  return (
    <ToastContext.Provider value={{ toasts, show, dismiss }}>
      {children}
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a ToastProvider');
  return ctx;
};
