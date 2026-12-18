import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarCheck,
  CalendarPlus,
  ClipboardList,
  DoorOpen,
  Map,
  MessageSquareWarning,
  RefreshCw,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { useApi } from '../hooks/useApi';
import { useRole } from '../hooks/useRole';
import { dashboardApi, ticketsApi } from '../services/api';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { BookingModal } from '../components/bookings/BookingModal';
import { formatDate, formatTimeRange } from '../utils/formatters';

export function DashboardPage() {
  const { user, role, isStaff, canBook } = useRole();
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  const {
    data: summary,
    loading,
    error,
    refetch,
  } = useApi(() => dashboardApi.summary(), [role]);

  const {
    data: assignedTickets,
    loading: staffLoading,
    refetch: refetchStaff,
  } = useApi(
    () => (isStaff && user?.id ? ticketsApi.list({ assigned_staff_id: user.id }) : Promise.resolve([])),
    [isStaff, user?.id],
    { immediate: isStaff }
  );

  const kpis = summary?.kpis || {
    totalRooms: 0,
    availableNow: 0,
    activeBookingsToday: 0,
    openTickets: 0,
    criticalBlockedRooms: 0,
  };

  const kpiCards = [
    {
      label: 'Total Rooms',
      value: kpis.totalRooms,
      icon: DoorOpen,
      tone: 'bg-slate-100 text-slate-700',
    },
    {
      label: 'Available Now',
      value: kpis.availableNow,
      icon: CalendarCheck,
      tone: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Active Bookings Today',
      value: kpis.activeBookingsToday,
      icon: CalendarPlus,
      tone: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Open Tickets',
      value: kpis.openTickets,
      icon: Wrench,
      tone: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Critical / Blocked Rooms',
      value: kpis.criticalBlockedRooms,
      icon: ShieldAlert,
      tone: 'bg-rose-50 text-rose-700',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Quick Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {isStaff
              ? 'Your assigned maintenance queue and live campus room status.'
              : 'Live campus classroom availability, reservations, and maintenance pulse.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {canBook && (
            <Button onClick={() => setBookingModalOpen(true)}>
              <CalendarPlus className="h-4 w-4" />
              Find &amp; Book Room
            </Button>
          )}
          {!isStaff && (
            <Link to="/maintenance/report">
              <Button variant="secondary">
                <MessageSquareWarning className="h-4 w-4" />
                Report Issue
              </Button>
            </Link>
          )}
          {isStaff ? (
            <Link to="/maintenance">
              <Button>
                <ClipboardList className="h-4 w-4" />
                Open Maintenance Console
              </Button>
            </Link>
          ) : (
            <Link to="/rooms?view=map">
              <Button variant="secondary">
                <Map className="h-4 w-4" />
                Floor Map
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Error state */}
      {error && (
        <Card className="border-rose-200 bg-rose-50/70">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-rose-800">
              <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
            <Button variant="secondary" size="sm" onClick={refetch}>
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        </Card>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => (
              <Card key={i}>
                <Skeleton className="h-4 w-24 mb-3" />
                <Skeleton className="h-8 w-14" />
              </Card>
            ))
          : kpiCards.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.label} hover className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-500">{item.label}</span>
                    <span className={`rounded-control p-1.5 ${item.tone}`}>
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-2.5 text-2xl font-extrabold text-slate-900 tabular-nums">
                    {item.value}
                  </p>
                </Card>
              );
            })}
      </div>

      {/* STAFF PRIORITY: Assigned Tickets First */}
      {isStaff && (
        <Card>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Assigned To You</h2>
              <p className="text-xs text-slate-500">
                Prioritize critical blockers and move active work orders forward.
              </p>
            </div>
            <Link to="/maintenance">
              <Button variant="secondary" size="sm">
                Manage All
              </Button>
            </Link>
          </div>

          {staffLoading ? (
            <div className="space-y-2.5">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : !assignedTickets || assignedTickets.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No assigned tickets"
              description="You have zero pending work orders assigned right now."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {assignedTickets.map((t) => (
                <Link
                  key={t.id}
                  to={`/maintenance?ticket=${t.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 hover:bg-slate-50 -mx-2 px-2 rounded-control transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">
                      {t.id} · {t.room_code}{' '}
                      <span className="font-normal text-slate-500">({t.category})</span>
                    </p>
                    <p className="text-xs text-slate-600 truncate max-w-xl mt-0.5">
                      {t.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={t.priority} size="xs" />
                    <StatusBadge status={t.status} size="xs" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Compact Floor Health Bar */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Floor Availability Health</h2>
            <p className="text-xs text-slate-500">
              Stacked classroom distribution across Academic Block A
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Available
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" /> Booked
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" /> Maintenance
            </span>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-full" />
          </div>
        ) : !summary?.floorHealth?.length ? (
          <EmptyState title="No floor telemetry" description="Floor health data is unavailable." />
        ) : (
          <div className="space-y-3">
            {summary.floorHealth.map((fl) => {
              const total = Math.max(1, fl.total);
              const availPct = Math.round((fl.available / total) * 100);
              const bookedPct = Math.round((fl.booked / total) * 100);
              const maintPct = Math.max(0, 100 - availPct - bookedPct);

              return (
                <div key={fl.floor} className="grid grid-cols-12 items-center gap-3">
                  <span className="col-span-3 sm:col-span-2 text-xs font-bold text-slate-700">
                    Floor {fl.floor}
                  </span>
                  <div className="col-span-6 sm:col-span-8 flex h-3.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      style={{ width: `${availPct}%` }}
                      className="bg-emerald-500 transition-all"
                      title={`Available: ${fl.available}`}
                    />
                    <div
                      style={{ width: `${bookedPct}%` }}
                      className="bg-rose-500 transition-all"
                      title={`Booked: ${fl.booked}`}
                    />
                    <div
                      style={{ width: `${maintPct}%` }}
                      className="bg-amber-400 transition-all"
                      title={`Maintenance: ${fl.maintenance}`}
                    />
                  </div>
                  <span className="col-span-3 sm:col-span-2 text-right text-xs font-semibold text-slate-600 tabular-nums">
                    {fl.available}/{fl.total} free
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Feeds: Recent Bookings & Open Tickets Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-bold text-slate-900">Recent Bookings</h2>
            {canBook && (
              <Link to="/bookings" className="text-xs font-semibold text-indigo-600 hover:underline">
                View all
              </Link>
            )}
          </div>
          {loading ? (
            <div className="space-y-2.5">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : !summary?.recentBookings?.length ? (
            <EmptyState
              icon={CalendarCheck}
              title="No bookings yet"
              description="Recent reservations will appear here once scheduled."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {summary.recentBookings.map((bk) => (
                <li key={bk.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {bk.room_code} · {bk.purpose}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                      {formatDate(bk.date)} · {formatTimeRange(bk.start_time, bk.end_time)} ·{' '}
                      {bk.user_name}
                    </p>
                  </div>
                  <StatusBadge status={bk.status} size="xs" />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-bold text-slate-900">Open Maintenance Tickets</h2>
            <Link to="/maintenance" className="text-xs font-semibold text-indigo-600 hover:underline">
              View queue
            </Link>
          </div>
          {loading ? (
            <div className="space-y-2.5">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : !summary?.openTicketsPreview?.length ? (
            <EmptyState
              icon={Wrench}
              title="No open tickets"
              description="All classroom infrastructure issues are resolved."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {summary.openTicketsPreview.map((t) => (
                <li key={t.id}>
                  <Link
                    to={`/maintenance?ticket=${t.id}`}
                    className="flex items-center justify-between gap-3 py-3 hover:bg-slate-50 -mx-2 px-2 rounded-control transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {t.room_code} · {t.category}
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{t.description}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <StatusBadge status={t.priority} size="xs" />
                      <StatusBadge status={t.status} size="xs" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <BookingModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        onBooked={() => {
          refetch();
          if (isStaff) refetchStaff();
        }}
      />
    </div>
  );
}
