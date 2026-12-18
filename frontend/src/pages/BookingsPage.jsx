import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck,
  CalendarPlus,
  RefreshCw,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useApi } from '../hooks/useApi';
import { useToast } from '../context/ToastContext';
import { bookingsApi, extractErrorMessage } from '../services/api';
import { Tabs } from '../components/ui/Tabs';
import { Table } from '../components/ui/Table';
import { StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { BookingModal } from '../components/bookings/BookingModal';
import {
  currentLocalTime,
  formatDate,
  formatTimeRange,
  todayIsoDate,
} from '../utils/formatters';

export function BookingsPage() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [rebookSimilar, setRebookSimilar] = useState(null);

  const {
    data: bookings,
    loading,
    error,
    refetch,
  } = useApi(() => bookingsApi.list({ mine: true }), []);

  const today = todayIsoDate();
  const nowTime = currentLocalTime();

  const grouped = useMemo(() => {
    const list = Array.isArray(bookings) ? bookings : [];
    const upcoming = list.filter(
      (b) =>
        b.status === 'CONFIRMED' &&
        (b.date > today || (b.date === today && b.end_time > nowTime))
    );
    const past = list.filter(
      (b) =>
        b.status === 'COMPLETED' ||
        (b.status === 'CONFIRMED' &&
          (b.date < today || (b.date === today && b.end_time <= nowTime)))
    );
    const cancelled = list.filter((b) => b.status === 'CANCELLED');
    return { upcoming, past, cancelled };
  }, [bookings, today, nowTime]);

  const currentRows = grouped[activeTab] || [];

  async function handleConfirmCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await bookingsApi.cancel(cancelTarget.id);
      toast.success('Booking cancelled', `Released ${cancelTarget.room_code} on ${cancelTarget.date}`);
      setCancelTarget(null);
      refetch();
    } catch (err) {
      toast.error('Cancellation failed', extractErrorMessage(err));
    } finally {
      setCancelling(false);
    }
  }

  const columns = [
    {
      key: 'room_code',
      header: 'Room',
      render: (row) => (
        <div>
          <p className="font-bold text-slate-900">{row.room_code}</p>
          <p className="text-xs text-slate-500">
            {row.building} · Floor {row.floor}
          </p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date & Time',
      render: (row) => (
        <div className="tabular-nums">
          <p className="font-semibold text-slate-800">{formatDate(row.date)}</p>
          <p className="text-xs text-slate-500">{formatTimeRange(row.start_time, row.end_time)}</p>
        </div>
      ),
    },
    {
      key: 'purpose',
      header: 'Purpose',
      render: (row) => <span className="text-slate-700">{row.purpose}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} size="xs" />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-2">
          <Button
            variant="secondary"
            size="xs"
            onClick={() => {
              setRebookSimilar({
                capacity: row.capacity || 30,
                facilities: row.facilities || [],
                purpose: row.purpose,
              });
              setBookingModalOpen(true);
            }}
          >
            <RotateCcw className="h-3 w-3" />
            Rebook Similar Room
          </Button>
          {row.status === 'CONFIRMED' &&
            (row.date > today || (row.date === today && row.end_time > nowTime)) && (
            <Button
              variant="ghost"
              size="xs"
              className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
              onClick={() => setCancelTarget(row)}
            >
              <XCircle className="h-3.5 w-3.5" />
              Cancel
            </Button>
          )}
        </div>
      ),
    },
  ];

  const tabs = [
    { key: 'upcoming', label: 'Upcoming', count: grouped.upcoming.length },
    { key: 'past', label: 'Past', count: grouped.past.length },
    { key: 'cancelled', label: 'Cancelled', count: grouped.cancelled.length },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">My Bookings</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track upcoming classroom reservations, cancel slots, or quickly rebook similar spaces.
          </p>
        </div>

        <Button
          onClick={() => {
            setRebookSimilar(null);
            setBookingModalOpen(true);
          }}
        >
          <CalendarPlus className="h-4 w-4" />
          New Booking
        </Button>
      </div>

      <Tabs tabs={tabs} activeKey={activeTab} onChange={setActiveTab} />

      {error && (
        <Card className="border-rose-200 bg-rose-50/70">
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-sm text-rose-800">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
              {error}
            </span>
            <Button variant="secondary" size="sm" onClick={refetch}>
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        </Card>
      )}

      {loading ? (
        <TableSkeleton rows={4} />
      ) : (
        <Table
          columns={columns}
          data={currentRows}
          emptyState={
            <EmptyState
              icon={CalendarCheck}
              title={`No ${activeTab} bookings`}
              description="Browse available rooms to reserve a classroom slot."
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setRebookSimilar(null);
                    setBookingModalOpen(true);
                  }}
                >
                  Book a Classroom
                </Button>
              }
            />
          }
        />
      )}

      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        loading={cancelling}
        title="Cancel Classroom Reservation?"
        message={
          cancelTarget
            ? `Release ${cancelTarget.room_code} on ${formatDate(cancelTarget.date)} (${formatTimeRange(
                cancelTarget.start_time,
                cancelTarget.end_time
              )})? Other campus members will immediately be able to book this slot.`
            : ''
        }
        confirmLabel="Cancel Booking"
      />

      <BookingModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        similarCriteria={rebookSimilar}
        initialSlot={rebookSimilar ? { purpose: rebookSimilar.purpose } : null}
        onBooked={refetch}
      />
    </div>
  );
}
