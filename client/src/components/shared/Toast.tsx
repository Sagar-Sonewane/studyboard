import React, { useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export function useToast() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback(
    (message: string, type: ToastMessage['type'] = 'info', durationMs = 2600) => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev.slice(-2), { id, type, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, durationMs);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { toasts, pushToast, dismissToast };
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed top-20 right-4 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl border-2 border-[#15162B] shadow-[3px_3px_0px_#15162B] text-xs font-display font-semibold animate-in fade-in slide-in-from-top-2 duration-150 ${
            toast.type === 'error'
              ? 'bg-[#FFDAD5] text-[#15162B]'
              : toast.type === 'success'
              ? 'bg-[#CFF5E5] text-[#15162B]'
              : 'bg-white text-[#15162B]'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-[#C42616] shrink-0" aria-hidden="true" />
            ) : toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#00875A] shrink-0" aria-hidden="true" />
            ) : (
              <Info className="w-4 h-4 text-[#3655FF] shrink-0" aria-hidden="true" />
            )}
            <span className="truncate">{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="p-0.5 rounded hover:bg-black/10 cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
