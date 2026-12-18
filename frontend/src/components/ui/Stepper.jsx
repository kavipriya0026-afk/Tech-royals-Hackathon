import { Check } from 'lucide-react';

export function Stepper({ steps, currentStep }) {
  const currentIdx = steps.findIndex((s) => s.key === currentStep);

  return (
    <ol className="flex items-center w-full gap-1" aria-label="Status progress">
      {steps.map((step, idx) => {
        const done = idx < currentIdx || (idx === steps.length - 1 && idx === currentIdx);
        const active = idx === currentIdx && !done;
        return (
          <li key={step.key} className="flex-1 flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold border transition-colors ${
                  done
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : active
                    ? 'bg-indigo-600 border-indigo-600 text-white ring-4 ring-indigo-100'
                    : 'bg-white border-slate-300 text-slate-400'
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </span>
              {idx < steps.length - 1 && (
                <div
                  className={`h-0.5 flex-1 rounded-full ${
                    idx < currentIdx ? 'bg-emerald-500' : 'bg-slate-200'
                  }`}
                />
              )}
            </div>
            <span
              className={`text-[11px] font-semibold truncate ${
                done ? 'text-emerald-700' : active ? 'text-indigo-700' : 'text-slate-400'
              }`}
            >
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
