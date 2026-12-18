import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CalendarCheck,
  CheckCheck,
  CheckCircle2,
  CircleDot,
  Clock,
  Minus,
  ShieldAlert,
  UserCheck,
  Wrench,
  XCircle,
} from 'lucide-react';

const TONE_MAP = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  sky: 'bg-sky-50 text-sky-700 border-sky-200',
  orange: 'bg-orange-50 text-orange-700 border-orange-200',
};

export function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-0.5 text-xs font-semibold leading-5 whitespace-nowrap ${
        TONE_MAP[tone] || TONE_MAP.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

const STATUS_CONFIG = {
  // Room statuses
  AVAILABLE: {
    label: 'Available',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CheckCircle2,
  },
  BOOKED: {
    label: 'Booked',
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: Clock,
  },
  MAINTENANCE: {
    label: 'Maintenance',
    classes: 'bg-maintenance-stripes text-amber-900 border-amber-300',
    icon: Wrench,
  },
  CONFLICT: {
    label: 'Conflict',
    classes: 'bg-white text-rose-700 border-rose-500 border-[1.5px]',
    icon: AlertTriangle,
  },

  // Priorities
  LOW: {
    label: 'Low',
    classes: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: ArrowDown,
  },
  MEDIUM: {
    label: 'Medium',
    classes: 'bg-sky-50 text-sky-700 border-sky-200',
    icon: Minus,
  },
  HIGH: {
    label: 'High',
    classes: 'bg-orange-50 text-orange-700 border-orange-200',
    icon: ArrowUp,
  },
  CRITICAL: {
    label: 'Critical',
    classes: 'bg-red-50 text-red-700 border-red-200',
    icon: ShieldAlert,
    pulseDot: true,
  },

  // Ticket statuses
  OPEN: {
    label: 'Open',
    classes: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    icon: CircleDot,
  },
  ASSIGNED: {
    label: 'Assigned',
    classes: 'bg-sky-50 text-sky-700 border-sky-200',
    icon: UserCheck,
  },
  IN_PROGRESS: {
    label: 'In Progress',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: Wrench,
  },
  RESOLVED: {
    label: 'Resolved',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CheckCheck,
  },

  // Booking statuses
  CONFIRMED: {
    label: 'Confirmed',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CalendarCheck,
  },
  COMPLETED: {
    label: 'Completed',
    classes: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: CheckCircle2,
  },
  CANCELLED: {
    label: 'Cancelled',
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: XCircle,
  },
};

export function StatusBadge({ status, labelOverride, size = 'sm', className = '' }) {
  const key = String(status || '').toUpperCase();
  const cfg = STATUS_CONFIG[key] || {
    label: status || 'Unknown',
    classes: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: CircleDot,
  };
  const Icon = cfg.icon;
  const sizeCls = size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-pill border font-semibold whitespace-nowrap ${sizeCls} ${cfg.classes} ${className}`}
    >
      {cfg.pulseDot ? (
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600" />
        </span>
      ) : (
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>{labelOverride || cfg.label}</span>
    </span>
  );
}
