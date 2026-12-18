import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarPlus, Clock, MessageSquareWarning, Users, Wrench } from 'lucide-react';
import { Drawer } from '../ui/Drawer';
import { StatusBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { FacilityIcons } from './FacilityIcons';
import { Skeleton } from '../ui/Skeleton';
import { bookingsApi, ticketsApi } from '../../services/api';
import { formatTimeRange, timeToMinutes, todayIsoDate } from '../../utils/formatters';
import { useRole } from '../../hooks/useRole';

const TIMELINE_HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];

export function RoomDetailDrawer({ room, isOpen, onClose, slotDate, onBook }) {
  const navigate = useNavigate();
  const { canBook } = useRole();
  const [bookings, setBookings] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);

  const targetDate = slotDate || todayIsoDate();

  useEffect(() => {
    if (!isOpen || !room?.id) return;
    let active = true;
    setLoading(true);
    Promise.all([
      bookingsApi.list({ room_id: room.id, date: targetDate }).catch(() => []),
      ticketsApi.list({ room_id: room.id }).catch(() => []),
    ])
      .then(([bList, tList]) => {
        if (!active) return;
        setBookings(
          (Array.isArray(bList) ? bList : []).filter(
            (b) => b.room_id === room.id && b.date === targetDate && b.status !== 'CANCELLED'
          )
        );
        setTickets(
          (Array.isArray(tList) ? tList : []).filter((t) => t.room_id === room.id)
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, room, targetDate]);

  if (!room) return null;

  const effectiveStatus = room.slot_status || room.status;
  const isBlocked = effectiveStatus === 'MAINTENANCE' || Boolean(room.blocking_ticket);

  function getHourState(hour) {
    if (isBlocked) return 'MAINTENANCE';
    const slotStart = hour * 60;
    const slotEnd = (hour + 1) * 60;
    const match = bookings.find((b) => {
      const bStart = timeToMinutes(b.start_time);
      const bEnd = timeToMinutes(b.end_time);
      return slotStart < bEnd && bStart < slotEnd;
    });
    return match ? 'BOOKED' : 'AVAILABLE';
  }

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={`${room.room_code} — Classroom Details`}
      subtitle={`${room.building} · Floor ${room.floor}`}
      width="md"
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              onClose();
              navigate(`/maintenance/report?room=${room.id}`);
            }}
          >
            <MessageSquareWarning className="h-4 w-4" />
            Report Issue
          </Button>
          {canBook && (
            <Button
              disabled={isBlocked}
              onClick={() => {
                onClose();
                onBook(room);
              }}
            >
              <CalendarPlus className="h-4 w-4" />
              {isBlocked ? 'Locked for Maintenance' : 'Book Room'}
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-6">
        {/* Status + Specs */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-control bg-white border border-slate-200 text-indigo-600 font-bold text-sm">
              {room.room_code}
            </div>
            <div>
              <p className="text-xs text-slate-500">Capacity</p>
              <p className="text-sm font-bold text-slate-900 tabular-nums flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-slate-400" /> {room.capacity} seats
              </p>
            </div>
          </div>
          <StatusBadge status={effectiveStatus} />
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Installed Facilities
          </h4>
          <FacilityIcons facilities={room.facilities} />
        </div>

        {/* Hourly Timeline */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Schedule Timeline ({targetDate})
            </h4>
            <span className="text-[11px] text-slate-500">08:00 – 20:00</span>
          </div>

          {loading ? (
            <Skeleton className="h-16 w-full" />
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-12 gap-1 rounded-control border border-slate-200 bg-slate-50 p-2">
                {TIMELINE_HOURS.map((hr) => {
                  const st = getHourState(hr);
                  const barColor =
                    st === 'MAINTENANCE'
                      ? 'bg-amber-400'
                      : st === 'BOOKED'
                      ? 'bg-rose-500'
                      : 'bg-emerald-500';
                  return (
                    <div key={hr} className="flex flex-col items-center gap-1">
                      <div
                        title={`${String(hr).padStart(2, '0')}:00 — ${st}`}
                        className={`h-6 w-full rounded-sm ${barColor}`}
                      />
                      <span className="text-[10px] text-slate-500 tabular-nums">{hr}</span>
                    </div>
                  );
                })}
              </div>

              {bookings.length > 0 ? (
                <ul className="space-y-1.5">
                  {bookings.map((bk) => (
                    <li
                      key={bk.id}
                      className="flex items-center justify-between rounded-control border border-slate-200 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">{bk.purpose}</p>
                        <p className="text-slate-500">{bk.user_name}</p>
                      </div>
                      <span className="font-semibold text-rose-700 tabular-nums shrink-0 inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatTimeRange(bk.start_time, bk.end_time)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500">
                  No confirmed bookings on {targetDate}.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Linked Maintenance Tickets */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Linked Maintenance Tickets
          </h4>
          {loading ? (
            <Skeleton className="h-20 w-full" />
          ) : tickets.length === 0 ? (
            <div className="rounded-control border border-dashed border-slate-200 px-4 py-4 text-center text-xs text-slate-500">
              No maintenance issues logged for {room.room_code}.
            </div>
          ) : (
            <ul className="space-y-2">
              {tickets.map((t) => (
                <li
                  key={t.id}
                  onClick={() => {
                    onClose();
                    navigate(`/maintenance?ticket=${t.id}`);
                  }}
                  className="cursor-pointer rounded-control border border-slate-200 p-3 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 inline-flex items-center gap-1.5">
                      <Wrench className="h-3.5 w-3.5 text-slate-400" />
                      {t.id} · {t.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <StatusBadge status={t.priority} size="xs" />
                      <StatusBadge status={t.status} size="xs" />
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600 line-clamp-2">{t.description}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Drawer>
  );
}
