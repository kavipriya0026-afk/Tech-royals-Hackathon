import { Monitor, Projector, Snowflake, Volume2, Presentation } from 'lucide-react';

const ICON_MAP = {
  Projector: Projector,
  AC: Snowflake,
  Smartboard: Presentation,
  'Lab PCs': Monitor,
  'Mic/Audio': Volume2,
};

export function FacilityIcons({ facilities = [], compact = false }) {
  if (!facilities || facilities.length === 0) {
    return <span className="text-xs text-slate-400">Standard seating</span>;
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {facilities.map((fac) => {
        const Icon = ICON_MAP[fac] || Monitor;
        return (
          <span
            key={fac}
            title={fac}
            aria-label={fac}
            className={`inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 text-slate-600 ${
              compact ? 'p-1.5' : 'px-2 py-1 text-[11px] font-medium'
            }`}
          >
            <Icon className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
            {!compact && <span>{fac}</span>}
          </span>
        );
      })}
    </div>
  );
}
