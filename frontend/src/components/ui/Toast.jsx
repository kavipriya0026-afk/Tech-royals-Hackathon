import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

const STYLES = {
  success: {
    box: 'border-emerald-200 bg-white',
    iconWrap: 'bg-emerald-50 text-emerald-600',
    icon: CheckCircle2,
  },
  error: {
    box: 'border-rose-200 bg-white',
    iconWrap: 'bg-rose-50 text-rose-600',
    icon: AlertCircle,
  },
  warning: {
    box: 'border-amber-200 bg-white',
    iconWrap: 'bg-amber-50 text-amber-600',
    icon: AlertTriangle,
  },
  info: {
    box: 'border-indigo-200 bg-white',
    iconWrap: 'bg-indigo-50 text-indigo-600',
    icon: Info,
  },
};

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[90] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0 pointer-events-none"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((t) => {
        const cfg = STYLES[t.variant] || STYLES.info;
        const Icon = cfg.icon;
        return (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-card border p-3.5 shadow-modal animate-slideInUp ${cfg.box}`}
          >
            <div className={`rounded-control p-1.5 shrink-0 ${cfg.iconWrap}`}>
              <Icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900">{t.title}</p>
              {t.description && <p className="mt-0.5 text-xs text-slate-600">{t.description}</p>}
              {t.action && <div className="mt-2">{t.action}</div>}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
