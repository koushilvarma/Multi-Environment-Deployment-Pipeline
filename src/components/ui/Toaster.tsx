import React from 'react';
import { useNotifications, ToastMessage } from '../../context/NotificationContext';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { cn } from '../../utils/cn';

export function Toaster() {
  const { toasts, removeToast } = useNotifications();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onClose }: { toast: ToastMessage; onClose: () => void }) {
  const icons = {
    success: <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />,
    error: <XCircle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />,
    warning: <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />,
    info: <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />,
  };

  const borders = {
    success: 'border-emerald-500/30 bg-emerald-500/5',
    error: 'border-rose-500/30 bg-rose-500/5',
    warning: 'border-amber-500/30 bg-amber-500/5',
    info: 'border-blue-500/30 bg-blue-500/5',
  };

  return (
    <div
      className={cn(
        'pointer-events-auto flex items-start gap-3 p-4 rounded-xl border bg-card text-card-foreground shadow-lg transition-all animate-fade-in backdrop-blur-md',
        borders[toast.type]
      )}
    >
      {icons[toast.type]}
      <div className="flex-1 space-y-0.5 pr-2">
        <h4 className="text-xs font-semibold text-foreground leading-tight">{toast.title}</h4>
        {toast.message && (
          <p className="text-xs text-muted-foreground leading-relaxed">{toast.message}</p>
        )}
      </div>
      <button
        onClick={onClose}
        className="text-muted-foreground hover:text-foreground transition-colors p-0.5 rounded"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
