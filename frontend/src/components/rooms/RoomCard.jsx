import { AlertTriangle, CalendarPlus, ShieldAlert, Users } from 'lucide-react';
import { StatusBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { FacilityIcons } from './FacilityIcons';

export function RoomCard({ room, onOpenDetail, onBook, canBook = true }) {
  const effectiveStatus = room.slot_status || room.status;
  const isBlocked = effectiveStatus === 'MAINTENANCE' || Boolean(room.blocking_ticket);
  const isBooked = effectiveStatus === 'BOOKED';

  return (
    <article
      onClick={() => onOpenDetail(room)}
      className={`group relative flex flex-col justify-between rounded-card border bg-white p-5 shadow-card transition-all duration-150 cursor-pointer hover:shadow-cardHover ${
        isBlocked
          ? 'border-amber-300 bg-maintenance-stripes-solid'
          : isBooked
          ? 'border-slate-200 hover:border-rose-200'
          : 'border-slate-200 hover:border-indigo-300'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
              {room.room_code}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {room.building} · Floor {room.floor}
            </p>
          </div>
          <StatusBadge status={effectiveStatus} />
        </div>

        <div className="mt-3.5 flex items-center gap-4 text-xs text-slate-600 tabular-nums">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Users className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {room.capacity} seats
          </span>
        </div>

        <div className="mt-3">
          <FacilityIcons facilities={room.facilities} compact />
        </div>

        {room.blocking_ticket && (
          <div className="mt-3 flex items-start gap-2 rounded-control border border-rose-200 bg-rose-50/90 px-2.5 py-2 text-[11px] text-rose-800">
            <ShieldAlert className="h-3.5 w-3.5 text-rose-600 shrink-0 mt-0.5" />
            <span className="line-clamp-2">
              <strong>{room.blocking_ticket.id}:</strong> {room.blocking_ticket.description}
            </span>
          </div>
        )}

        {!room.blocking_ticket && isBooked && room.active_booking && (
          <div className="mt-3 flex items-center gap-1.5 rounded-control border border-rose-100 bg-rose-50/70 px-2.5 py-1.5 text-[11px] text-rose-800">
            <AlertTriangle className="h-3.5 w-3.5 text-rose-500 shrink-0" />
            <span className="truncate tabular-nums">
              {room.active_booking.start_time}–{room.active_booking.end_time} ·{' '}
              {room.active_booking.user_name}
            </span>
          </div>
        )}
      </div>

      <div
        className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        {isBlocked ? (
          <Button
            variant="warning"
            size="sm"
            className="w-full"
            onClick={() => onOpenDetail(room)}
          >
            View Blocker
          </Button>
        ) : canBook ? (
          <Button
            variant={isBooked ? 'secondary' : 'primary'}
            size="sm"
            className="w-full"
            onClick={() => onBook(room)}
          >
            <CalendarPlus className="h-3.5 w-3.5" />
            {isBooked ? 'Book Slot (Conflict Check)' : 'Book Slot'}
          </Button>
        ) : (
          <Button variant="secondary" size="sm" className="w-full" onClick={() => onOpenDetail(room)}>
            Inspect Room
          </Button>
        )}
      </div>
    </article>
  );
}
