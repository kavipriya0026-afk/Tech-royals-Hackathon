import { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Clock,
  Download,
  RefreshCw,
  Ticket,
  Users,
} from 'lucide-react';
import { useApi } from '../hooks/useApi';
import { useToast } from '../context/ToastContext';
import {
  dashboardApi,
  exportApi,
  extractErrorMessage,
  ticketsApi,
} from '../services/api';
import { downloadCsv, triggerDownload } from '../utils/csv';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { StatusBadge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { HorizontalBarChart, PriorityDonutChart } from '../components/charts/SimpleCharts';

export function AdminAnalyticsPage() {
  const { toast } = useToast();
  const [assigningId, setAssigningId] = useState(null);
  const [exporting, setExporting] = useState('');

  const { data: analytics, loading, error, refetch } = useApi(() => dashboardApi.analytics(), []);

  async function handleQuickAssign(ticketId, staffId) {
    if (!staffId) return;
    setAssigningId(ticketId);
    try {
      await ticketsApi.update(ticketId, { assigned_staff_id: staffId });
      toast.success('Technician assigned', `Ticket ${ticketId} dispatched.`);
      refetch();
    } catch (err) {
      toast.error('Assignment failed', extractErrorMessage(err));
    } finally {
      setAssigningId(null);
    }
  }

  async function handleExport(kind) {
    setExporting(kind);
    try {
      const blob =
        kind === 'bookings' ? await exportApi.bookingsCsv() : await exportApi.ticketsCsv();
      if (blob instanceof Blob) {
        triggerDownload(`campusflow-${kind}.csv`, blob);
        toast.success('CSV exported', `Downloaded ${kind} report from server.`);
        return;
      }

      // Client-side fallback when endpoint falls back to dev mock
      const rows =
        kind === 'bookings'
          ? (analytics?.rawBookings || []).map((b) => ({
              id: b.id,
              room_code: b.room_code,
              building: b.building,
              floor: b.floor,
              date: b.date,
              start_time: b.start_time,
              end_time: b.end_time,
              user_name: b.user_name,
              purpose: b.purpose,
              status: b.status,
            }))
          : (analytics?.rawTickets || []).map((t) => ({
              id: t.id,
              room_code: t.room_code,
              category: t.category,
              priority: t.priority,
              status: t.status,
              reporter: t.reporter_name,
              assigned_staff: t.assigned_staff_name || 'Unassigned',
              created_at: t.created_at,
            }));

      downloadCsv(`campusflow-${kind}.csv`, rows);
      toast.success('CSV exported', `Generated ${kind} CSV from loaded records.`);
    } catch (err) {
      toast.error('Export failed', extractErrorMessage(err));
    } finally {
      setExporting('');
    }
  }

  const kpis = analytics?.kpis || {
    avgUtilizationPct: 0,
    avgResolutionHours: 0,
    totalBookings: 0,
    unassignedTickets: 0,
  };

  return (
    <div className="space-y-6">
      {/* Header + CSV Export */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Campus Operations Analytics
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Floor utilization, maintenance bottlenecks, maintenance staff workload, and rapid ticket dispatch.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            loading={exporting === 'bookings'}
            onClick={() => handleExport('bookings')}
          >
            <Download className="h-4 w-4" />
            Export Bookings CSV
          </Button>
          <Button
            variant="secondary"
            size="sm"
            loading={exporting === 'tickets'}
            onClick={() => handleExport('tickets')}
          >
            <Download className="h-4 w-4" />
            Export Tickets CSV
          </Button>
        </div>
      </div>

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

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-8 w-16" />
            </Card>
          ))
        ) : (
          <>
            <Card>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Avg Room Utilization</span>
                <BarChart3 className="h-4 w-4 text-indigo-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
                {kpis.avgUtilizationPct}%
              </p>
            </Card>
            <Card>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Avg Resolution Time</span>
                <Clock className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
                {kpis.avgResolutionHours}h
              </p>
            </Card>
            <Card>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Active Reservations</span>
                <Users className="h-4 w-4 text-sky-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
                {kpis.totalBookings}
              </p>
            </Card>
            <Card>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Unassigned Queue</span>
                <Ticket className="h-4 w-4 text-amber-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
                {kpis.unassignedTickets}
              </p>
            </Card>
          </>
        )}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-base font-bold text-slate-900 mb-1">Room Utilization by Floor</h2>
          <p className="text-xs text-slate-500 mb-4">Scheduled classroom occupancy rate per floor</p>
          {loading ? (
            <Skeleton className="h-36 w-full" />
          ) : (
            <HorizontalBarChart
              items={analytics?.utilizationByFloor || []}
              labelKey="label"
              valueKey="utilizationPct"
              unit="%"
              barColor="bg-indigo-600"
            />
          )}
        </Card>

        <Card>
          <h2 className="text-base font-bold text-slate-900 mb-1">Tickets by Category</h2>
          <p className="text-xs text-slate-500 mb-4">Volume of reported issues across systems</p>
          {loading ? (
            <Skeleton className="h-36 w-full" />
          ) : (
            <HorizontalBarChart
              items={analytics?.ticketsByCategory || []}
              labelKey="category"
              valueKey="count"
              barColor="bg-amber-500"
            />
          )}
        </Card>

        <Card>
          <h2 className="text-base font-bold text-slate-900 mb-1">Tickets by Priority</h2>
          <p className="text-xs text-slate-500 mb-4">Severity split across open and resolved tickets</p>
          {loading ? (
            <Skeleton className="h-36 w-full" />
          ) : (
            <PriorityDonutChart data={analytics?.priorityCounts || []} />
          )}
        </Card>

        <Card>
          <h2 className="text-base font-bold text-slate-900 mb-1">Maintenance Staff Workload</h2>
          <p className="text-xs text-slate-500 mb-4">Open vs resolved tickets per technician</p>
          {loading ? (
            <Skeleton className="h-36 w-full" />
          ) : !analytics?.staffWorkload?.length ? (
            <EmptyState
              title="No maintenance staff"
              description="No maintenance staff profiles loaded."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {analytics.staffWorkload.map((member) => (
                <li key={member.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{member.name}</p>
                    <p className="text-xs text-slate-500">{member.department}</p>
                  </div>
                  <div className="flex items-center gap-3 text-xs tabular-nums">
                    <span className="rounded-pill bg-amber-50 border border-amber-200 px-2.5 py-0.5 font-semibold text-amber-800">
                      {member.open} active
                    </span>
                    <span className="rounded-pill bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-semibold text-emerald-700">
                      {member.resolved} resolved
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Inline Maintenance Staff Assignment for Unassigned Tickets */}
      <Card>
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">Unassigned Ticket Dispatch</h2>
          <p className="text-xs text-slate-500">
            Assign technicians inline without leaving the analytics workspace.
          </p>
        </div>

        {loading ? (
          <Skeleton className="h-24 w-full" />
        ) : !analytics?.unassignedQueue?.length ? (
          <EmptyState
            title="Dispatch queue clear"
            description="Every open maintenance ticket currently has an assigned technician."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {analytics.unassignedQueue.map((t) => (
              <div
                key={t.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {t.id} · {t.room_code}
                    </span>
                    <StatusBadge status={t.priority} size="xs" />
                    <span className="text-xs font-medium text-slate-500">{t.category}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-1">{t.description}</p>
                </div>

                <div className="w-full sm:w-56 shrink-0">
                  <Select
                    aria-label={`Assign maintenance staff to ${t.id}`}
                    value=""
                    disabled={assigningId === t.id}
                    onChange={(e) => handleQuickAssign(t.id, e.target.value)}
                  >
                    <option value="">Assign technician...</option>
                    {(analytics?.staffList || []).map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
