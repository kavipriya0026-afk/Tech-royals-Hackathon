import { AlertTriangle, ArrowRight, Clock, Users } from 'lucide-react';
import { StatusBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { formatDate, formatTimeRange } from '../../utils/formatters';

export function ConflictCard({ conflictData, onSelectSuggestion, submitting }) {
  if (!conflictData) return null;

  const { message, conflict, suggestions = [] } = conflictData;
  const clashing = conflict?.booking;

  return (
    <div
      role="alert"
      className="rounded-card border-2 border-rose-300 bg-rose-50/70 p-4 space-y-3.5 animate-fadeIn"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="rounded-control bg-rose-100 p-1.5 text-rose-700 shrink-0 mt-0.5">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-rose-900">Scheduling Conflict Detected</h3>
              <StatusBadge status="CONFLICT" size="xs" />
            </div>
            <p className="mt-1 text-xs text-rose-800">{message}</p>
          </div>
        </div>
      </div>

      {clashing && (
        <div className="rounded-control border border-rose-200 bg-white p-3 text-xs space-y-1">
          <p className="font-bold text-slate-900">
            Clashing Booking: {clashing.room_code || 'Room'} ·{' '}
            <span className="tabular-nums">
              {formatDate(clashing.date)} ({formatTimeRange(clashing.start_time, clashing.end_time)})
            </span>
          </p>
          <p className="text-slate-600">
            Reserved by <span className="font-semibold text-slate-800">{clashing.user_name}</span>
            {clashing.purpose ? ` — "${clashing.purpose}"` : ''}
          </p>
        </div>
      )}

      {suggestions.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-rose-900">
            Suggested Alternatives (One-Click Rebook)
          </p>
          <div className="grid grid-cols-1 gap-2">
            {suggestions.map((item, idx) => {
              const room = item.room || {};
              return (
                <div
                  key={`${room.id || idx}-${item.start_time}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-emerald-200 bg-white px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900">
                      {room.room_code}{' '}
                      <span className="font-normal text-slate-500">· Floor {room.floor}</span>
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2.5 text-[11px] text-slate-600 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3 w-3 text-slate-400" /> {room.capacity} seats
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 text-slate-400" />{' '}
                        {formatTimeRange(item.start_time, item.end_time)}
                      </span>
                    </p>
                  </div>
                  <Button
                    size="xs"
                    loading={submitting}
                    onClick={() => onSelectSuggestion(item)}
                  >
                    Book {room.room_code}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
