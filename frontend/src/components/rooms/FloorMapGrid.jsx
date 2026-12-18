import { Users, Wrench, ShieldAlert } from 'lucide-react';
import { StatusBadge } from '../ui/Badge';

const TILE_THEME = {
  AVAILABLE: 'border-emerald-300 bg-emerald-50/80 hover:border-emerald-500 hover:bg-emerald-50',
  BOOKED: 'border-rose-300 bg-rose-50/80 hover:border-rose-500 hover:bg-rose-50',
  MAINTENANCE: 'border-amber-300 bg-maintenance-stripes hover:border-amber-500',
};

export function FloorMapGrid({ rooms = [], onSelectRoom }) {
  const floors = Array.from(new Set(rooms.map((r) => r.floor))).sort((a, b) => a - b);

  return (
    <div className="space-y-6">
      {floors.map((floorNum) => {
        const floorRooms = rooms.filter((r) => r.floor === floorNum);
        const topRow = floorRooms.slice(0, Math.ceil(floorRooms.length / 2));
        const bottomRow = floorRooms.slice(Math.ceil(floorRooms.length / 2));

        const renderWing = (list) => (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {list.map((room) => {
              const status = room.slot_status || room.status;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => onSelectRoom(room)}
                  className={`flex flex-col justify-between rounded-card border-2 p-4 text-left transition-all duration-150 ${
                    TILE_THEME[status] || TILE_THEME.AVAILABLE
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 w-full">
                    <div>
                      <span className="text-base font-extrabold text-slate-900">
                        {room.room_code}
                      </span>
                      <p className="text-[11px] text-slate-600 mt-0.5 tabular-nums flex items-center gap-1">
                        <Users className="h-3 w-3" /> {room.capacity} seats
                      </p>
                    </div>
                    <StatusBadge status={status} size="xs" />
                  </div>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-600">
                    <span className="truncate max-w-[75%]">
                      {room.facilities.slice(0, 3).join(' · ') || 'Standard'}
                    </span>
                    {room.blocking_ticket ? (
                      <ShieldAlert className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                    ) : status === 'MAINTENANCE' ? (
                      <Wrench className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        );

        return (
          <section
            key={floorNum}
            className="rounded-card border border-slate-200 bg-white p-5 shadow-card space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Floor {floorNum} Architectural Block Plan
              </h3>
              <span className="text-xs text-slate-500 tabular-nums">
                {floorRooms.length} classrooms
              </span>
            </div>

            {renderWing(topRow)}

            {bottomRow.length > 0 && (
              <>
                <div className="flex items-center gap-3 py-1">
                  <div className="h-px flex-1 bg-slate-200" />
                  <span className="rounded-pill border border-slate-200 bg-slate-50 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Central Corridor · Floor {floorNum}
                  </span>
                  <div className="h-px flex-1 bg-slate-200" />
                </div>
                {renderWing(bottomRow)}
              </>
            )}
          </section>
        );
      })}
    </div>
  );
}
