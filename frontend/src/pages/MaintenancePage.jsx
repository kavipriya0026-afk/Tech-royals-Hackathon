import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ClipboardList,
  Columns3,
  Plus,
  RefreshCw,
  Table as TableIcon,
  Wrench,
} from 'lucide-react';
import { useApi } from '../hooks/useApi';
import { useRole } from '../hooks/useRole';
import { roomsApi, ticketsApi, usersApi } from '../services/api';
import {
  PRIORITY_OPTIONS,
  TICKET_CATEGORIES,
  TICKET_STATUSES,
} from '../utils/constants';
import { formatDateTime } from '../utils/formatters';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { Chip } from '../components/ui/Chip';
import { Table } from '../components/ui/Table';
import { StatusBadge } from '../components/ui/Badge';
import { TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { TicketDrawer } from '../components/tickets/TicketDrawer';

export function MaintenancePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isStaff, isAdmin, canBook } = useRole();

  const [viewMode, setViewMode] = useState('table'); // 'table' | 'board'
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [roomFilter, setRoomFilter] = useState('ALL');
  const [assignedToMe, setAssignedToMe] = useState(false);

  const [selectedTicket, setSelectedTicket] = useState(null);

  const {
    data: tickets,
    loading,
    error,
    refetch,
  } = useApi(() => ticketsApi.list(), []);

  const { data: rooms } = useApi(() => roomsApi.list(), []);
  const { data: staffUsers } = useApi(
    () => (isAdmin ? usersApi.list({ role: 'STAFF' }) : Promise.resolve([])),
    [isAdmin],
    { immediate: isAdmin }
  );

  // Open drawer if ?ticket=TKT-401 is present
  useEffect(() => {
    const tId = searchParams.get('ticket');
    if (tId && Array.isArray(tickets)) {
      const found = tickets.find((t) => t.id === tId);
      if (found) setSelectedTicket(found);
    }
  }, [searchParams, tickets]);

  const filteredTickets = useMemo(() => {
    const list = Array.isArray(tickets) ? tickets : [];
    return list.filter((t) => {
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      if (priorityFilter !== 'ALL' && t.priority !== priorityFilter) return false;
      if (categoryFilter !== 'ALL' && t.category !== categoryFilter) return false;
      if (roomFilter !== 'ALL' && t.room_id !== roomFilter) return false;
      if (assignedToMe && t.assigned_staff_id !== user?.id) return false;
      return true;
    });
  }, [tickets, statusFilter, priorityFilter, categoryFilter, roomFilter, assignedToMe, user?.id]);

  function openTicket(t) {
    setSelectedTicket(t);
    setSearchParams({ ticket: t.id }, { replace: true });
  }

  function closeTicket() {
    setSelectedTicket(null);
    setSearchParams({}, { replace: true });
  }

  function handleTicketUpdated(updated) {
    setSelectedTicket(updated);
    refetch();
  }

  const columns = [
    {
      key: 'id',
      header: 'Ticket',
      render: (row) => (
        <div>
          <p className="font-bold text-slate-900">{row.id}</p>
          <p className="text-xs text-slate-500">{row.room_code}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category & Issue',
      render: (row) => (
        <div className="max-w-xs">
          <p className="font-semibold text-slate-800">{row.category}</p>
          <p className="text-xs text-slate-500 truncate">{row.description}</p>
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (row) => <StatusBadge status={row.priority} size="xs" />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} size="xs" />,
    },
    {
      key: 'assigned_staff_name',
      header: 'Assigned Maintenance Staff',
      render: (row) =>
        row.assigned_staff_name ? (
          <span className="text-xs font-medium text-slate-800">{row.assigned_staff_name}</span>
        ) : (
          <span className="text-xs text-slate-400">Unassigned</span>
        ),
    },
    {
      key: 'created_at',
      header: 'Logged',
      render: (row) => (
        <span className="text-xs text-slate-500 tabular-nums">{formatDateTime(row.created_at)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            {isStaff || isAdmin ? 'Maintenance Console' : 'Maintenance Tickets'}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track fault triage, inspect photo evidence, and monitor resolution progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {canBook && (
            <Link to="/maintenance/report">
              <Button size="sm">
                <Plus className="h-4 w-4" />
                Report Issue
              </Button>
            </Link>
          )}

          <div className="inline-flex rounded-control border border-slate-200 bg-white p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-pressed={viewMode === 'table'}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'table'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TableIcon className="h-3.5 w-3.5" />
              Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode('board')}
              aria-pressed={viewMode === 'board'}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'board'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" />
              Board
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <Card padding="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Select
            label="Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            {TICKET_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st.replace('_', ' ')}
              </option>
            ))}
          </Select>

          <Select
            label="Priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="ALL">All Priorities</option>
            {PRIORITY_OPTIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </Select>

          <Select
            label="Category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="ALL">All Categories</option>
            {TICKET_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>

          <Select label="Room" value={roomFilter} onChange={(e) => setRoomFilter(e.target.value)}>
            <option value="ALL">All Rooms</option>
            {(Array.isArray(rooms) ? rooms : []).map((rm) => (
              <option key={rm.id} value={rm.id}>
                {rm.room_code} (Floor {rm.floor})
              </option>
            ))}
          </Select>
        </div>

        {(isStaff || isAdmin) && (
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
            {isStaff && (
              <Chip
                label="Assigned to me"
                selected={assignedToMe}
                onClick={() => setAssignedToMe((v) => !v)}
                icon={<Wrench className="h-3.5 w-3.5" />}
              />
            )}
            <span className="text-xs text-slate-500 tabular-nums ml-auto">
              Showing {filteredTickets.length} ticket{filteredTickets.length === 1 ? '' : 's'}
            </span>
          </div>
        )}
      </Card>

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
        <TableSkeleton rows={5} />
      ) : filteredTickets.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No matching tickets"
          description="Try relaxing your filters or submit a new classroom maintenance report."
        />
      ) : viewMode === 'table' ? (
        <Table columns={columns} data={filteredTickets} onRowClick={openTicket} />
      ) : (
        /* Kanban Board */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {TICKET_STATUSES.map((colStatus) => {
            const colTickets = filteredTickets.filter((t) => t.status === colStatus);
            return (
              <div
                key={colStatus}
                className="flex flex-col rounded-card border border-slate-200 bg-slate-100/70 p-3 min-h-[320px]"
              >
                <div className="flex items-center justify-between px-1 pb-3">
                  <StatusBadge status={colStatus} size="xs" />
                  <span className="text-xs font-bold text-slate-500 tabular-nums">
                    {colTickets.length}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1">
                  {colTickets.length === 0 ? (
                    <p className="py-8 text-center text-xs text-slate-400">No tickets</p>
                  ) : (
                    colTickets.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => openTicket(t)}
                        className="w-full text-left rounded-card border border-slate-200 bg-white p-3.5 shadow-card hover:border-indigo-300 hover:shadow-cardHover transition-all"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            {t.id} · {t.room_code}
                          </span>
                          <StatusBadge status={t.priority} size="xs" />
                        </div>
                        <p className="mt-1.5 text-xs font-semibold text-indigo-700">{t.category}</p>
                        <p className="mt-1 text-xs text-slate-600 line-clamp-2">{t.description}</p>
                        <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                          <span>{t.assigned_staff_name || 'Unassigned'}</span>
                          <span>{t.reporter_name}</span>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <TicketDrawer
        ticket={selectedTicket}
        isOpen={Boolean(selectedTicket)}
        onClose={closeTicket}
        staffList={Array.isArray(staffUsers) ? staffUsers : []}
        onUpdated={handleTicketUpdated}
      />
    </div>
  );
}
