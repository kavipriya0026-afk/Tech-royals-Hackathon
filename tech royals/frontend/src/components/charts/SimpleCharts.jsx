export function HorizontalBarChart({ items = [], valueKey = 'value', labelKey = 'label', unit = '', barColor = 'bg-indigo-600' }) {
  const maxVal = Math.max(1, ...items.map((item) => Number(item[valueKey]) || 0));

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const val = Number(item[valueKey]) || 0;
        const pct = Math.max(4, Math.round((val / maxVal) * 100));
        return (
          <div key={item[labelKey]} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">{item[labelKey]}</span>
              <span className="font-bold text-slate-900 tabular-nums">
                {val}
                {unit}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

const PRIORITY_COLORS = {
  LOW: { stroke: '#64748B', dot: 'bg-slate-500', label: 'Low' },
  MEDIUM: { stroke: '#0EA5E9', dot: 'bg-sky-500', label: 'Medium' },
  HIGH: { stroke: '#F97316', dot: 'bg-orange-500', label: 'High' },
  CRITICAL: { stroke: '#EF4444', dot: 'bg-red-500', label: 'Critical' },
};

export function PriorityDonutChart({ data = [] }) {
  const total = data.reduce((sum, d) => sum + (d.count || 0), 0);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90" role="img" aria-label="Tickets by priority donut chart">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="transparent"
            stroke="#F1F5F9"
            strokeWidth="16"
          />
          {total > 0 &&
            data.map((seg) => {
              if (!seg.count) return null;
              const segLen = (seg.count / total) * circumference;
              const dashArray = `${segLen} ${circumference - segLen}`;
              const dashOffset = -cumulativeOffset;
              cumulativeOffset += segLen;
              const color = PRIORITY_COLORS[seg.priority]?.stroke || '#6366F1';
              return (
                <circle
                  key={seg.priority}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="transparent"
                  stroke={color}
                  strokeWidth="16"
                  strokeDasharray={dashArray}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="butt"
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-extrabold text-slate-900 tabular-nums">{total}</span>
          <span className="text-[11px] font-medium text-slate-500">Tickets</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 flex-1 w-full">
        {data.map((seg) => {
          const cfg = PRIORITY_COLORS[seg.priority] || PRIORITY_COLORS.LOW;
          const pct = total > 0 ? Math.round((seg.count / total) * 100) : 0;
          return (
            <div key={seg.priority} className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-2 text-slate-700 font-medium">
                <span className={`h-2.5 w-2.5 rounded-full ${cfg.dot}`} />
                {cfg.label}
              </span>
              <span className="font-bold text-slate-900 tabular-nums">
                {seg.count} <span className="font-normal text-slate-400">({pct}%)</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
