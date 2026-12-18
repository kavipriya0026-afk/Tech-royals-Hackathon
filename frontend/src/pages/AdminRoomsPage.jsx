import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Edit3,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  Trash2,
  Wrench,
} from 'lucide-react';
import { useApi } from '../hooks/useApi';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage, roomsApi } from '../services/api';
import { BUILDINGS, FACILITIES, FLOORS } from '../utils/constants';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Table } from '../components/ui/Table';
import { StatusBadge } from '../components/ui/Badge';
import { Drawer } from '../components/ui/Drawer';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { FacilityIcons } from '../components/rooms/FacilityIcons';

const INITIAL_FORM = {
  building: BUILDINGS[0],
  floor: 1,
  room_code: '',
  capacity: 40,
  facilities: ['Projector', 'AC'],
  status: 'AVAILABLE',
};

export function AdminRoomsPage() {
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 200);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [toggleTarget, setToggleTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const { data: rooms, loading, error, refetch } = useApi(() => roomsApi.list(), []);

  const filteredRooms = useMemo(() => {
    const list = Array.isArray(rooms) ? rooms : [];
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (r) =>
        r.room_code.toLowerCase().includes(q) ||
        r.building.toLowerCase().includes(q) ||
        String(r.floor).includes(q)
    );
  }, [rooms, debouncedSearch]);

  function openCreateDrawer() {
    setEditingRoom(null);
    setForm(INITIAL_FORM);
    setFormError('');
    setDrawerOpen(true);
  }

  function openEditDrawer(room) {
    setEditingRoom(room);
    setForm({
      building: room.building,
      floor: room.floor,
      room_code: room.room_code,
      capacity: room.capacity,
      facilities: room.facilities || [],
      status: room.status || 'AVAILABLE',
    });
    setFormError('');
    setDrawerOpen(true);
  }

  function toggleFacilityOption(fac) {
    setForm((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(fac)
        ? prev.facilities.filter((f) => f !== fac)
        : [...prev.facilities, fac],
    }));
  }

  async function handleSaveRoom(e) {
    e.preventDefault();
    setFormError('');

    if (!form.room_code.trim()) {
      setFormError('Room code is required (e.g., A-106).');
      return;
    }
    if (Number(form.capacity) < 5) {
      setFormError('Capacity must be at least 5 seats.');
      return;
    }

    setSaving(true);
    try {
      if (editingRoom) {
        await roomsApi.update(editingRoom.id, form);
        toast.success('Classroom updated', `${form.room_code} changes saved.`);
      } else {
        await roomsApi.create(form);
        toast.success('Classroom created', `${form.room_code} added to inventory.`);
      }
      setDrawerOpen(false);
      refetch();
    } catch (err) {
      const msg = extractErrorMessage(err);
      setFormError(msg);
      toast.error('Save failed', msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmStatusToggle() {
    if (!toggleTarget) return;
    const nextStatus = toggleTarget.status === 'MAINTENANCE' ? 'AVAILABLE' : 'MAINTENANCE';
    setConfirmBusy(true);
    try {
      await roomsApi.update(toggleTarget.id, { status: nextStatus });
      toast.success('Room status updated', `${toggleTarget.room_code} is now ${nextStatus}`);
      setToggleTarget(null);
      refetch();
    } catch (err) {
      toast.error('Status update failed', extractErrorMessage(err));
    } finally {
      setConfirmBusy(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setConfirmBusy(true);
    try {
      await roomsApi.remove(deleteTarget.id);
      toast.success('Classroom deleted', `${deleteTarget.room_code} removed.`);
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      toast.error('Cannot delete classroom', extractErrorMessage(err));
      setDeleteTarget(null);
    } finally {
      setConfirmBusy(false);
    }
  }

  const columns = [
    {
      key: 'room_code',
      header: 'Room Code',
      render: (row) => <span className="font-bold text-slate-900">{row.room_code}</span>,
    },
    {
      key: 'building',
      header: 'Building & Floor',
      render: (row) => (
        <span className="text-xs text-slate-600">
          {row.building} · Floor {row.floor}
        </span>
      ),
    },
    {
      key: 'capacity',
      header: 'Capacity',
      render: (row) => <span className="tabular-nums font-medium">{row.capacity} seats</span>,
    },
    {
      key: 'facilities',
      header: 'Facilities',
      render: (row) => <FacilityIcons facilities={row.facilities} compact />,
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
        <div className="inline-flex items-center justify-end gap-1.5">
          <Button
            variant="secondary"
            size="xs"
            onClick={() => setToggleTarget(row)}
            title="Toggle Available / Maintenance"
          >
            <Wrench className="h-3.5 w-3.5" />
            {row.status === 'MAINTENANCE' ? 'Set Available' : 'Set Maint.'}
          </Button>
          <Button
            variant="ghost"
            size="xs"
            aria-label={`Edit ${row.room_code}`}
            onClick={() => openEditDrawer(row)}
          >
            <Edit3 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="xs"
            aria-label={`Delete ${row.room_code}`}
            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
            onClick={() => setDeleteTarget(row)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Classroom Inventory Management
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Register new classrooms, edit facility specs, or lock rooms for maintenance.
          </p>
        </div>

        <Button onClick={openCreateDrawer}>
          <Plus className="h-4 w-4" />
          Add Classroom
        </Button>
      </div>

      <Card padding="p-4">
        <div className="max-w-sm">
          <Input
            placeholder="Search by room code, building, or floor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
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
        <TableSkeleton rows={6} />
      ) : (
        <Table
          columns={columns}
          data={filteredRooms}
          emptyState={
            <EmptyState
              icon={Settings2}
              title="No classrooms found"
              description="Add a new classroom or clear your search filter."
            />
          }
        />
      )}

      {/* Create / Edit Drawer */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editingRoom ? `Edit ${editingRoom.room_code}` : 'Register New Classroom'}
        subtitle="Configure capacity, floor placement, and installed equipment."
      >
        <form id="admin-room-form" onSubmit={handleSaveRoom} className="space-y-4">
          <Select
            label="Building"
            value={form.building}
            onChange={(e) => setForm({ ...form, building: e.target.value })}
            options={BUILDINGS}
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Floor"
              value={form.floor}
              onChange={(e) => setForm({ ...form, floor: Number(e.target.value) })}
              options={FLOORS.map((f) => ({ value: f, label: `Floor ${f}` }))}
            />
            <Input
              label="Room Code"
              placeholder="A-106"
              value={form.room_code}
              onChange={(e) => setForm({ ...form, room_code: e.target.value.toUpperCase() })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Capacity (Seats)"
              type="number"
              min="5"
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
            />
            <Select
              label="Manual Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={[
                { value: 'AVAILABLE', label: 'Available' },
                { value: 'MAINTENANCE', label: 'Maintenance' },
              ]}
            />
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700 mb-2">Facilities</p>
            <div className="grid grid-cols-2 gap-2">
              {FACILITIES.map((fac) => {
                const checked = form.facilities.includes(fac);
                return (
                  <label
                    key={fac}
                    className={`flex items-center gap-2 rounded-control border px-3 py-2 text-xs font-medium cursor-pointer transition-colors ${
                      checked
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFacilityOption(fac)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>{fac}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {formError && (
            <p
              role="alert"
              className="rounded-control border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
            >
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <Button variant="secondary" onClick={() => setDrawerOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingRoom ? 'Save Changes' : 'Create Classroom'}
            </Button>
          </div>
        </form>
      </Drawer>

      {/* Inline Status Toggle Confirmation */}
      <ConfirmModal
        isOpen={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        onConfirm={handleConfirmStatusToggle}
        loading={confirmBusy}
        variant="warning"
        title={
          toggleTarget?.status === 'MAINTENANCE'
            ? `Reopen ${toggleTarget?.room_code}?`
            : `Place ${toggleTarget?.room_code} under Maintenance?`
        }
        message={
          toggleTarget?.status === 'MAINTENANCE'
            ? `Marking ${toggleTarget?.room_code} as AVAILABLE will allow students and faculty to reserve it again.`
            : `Marking ${toggleTarget?.room_code} as MAINTENANCE will block all new bookings until reopened.`
        }
        confirmLabel={
          toggleTarget?.status === 'MAINTENANCE' ? 'Set Available' : 'Lock for Maintenance'
        }
      />

      {/* Delete Guard Confirmation */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={confirmBusy}
        variant="danger"
        title={`Delete Classroom ${deleteTarget?.room_code}?`}
        message={`Deleting ${deleteTarget?.room_code} permanently removes it from the campus floor map. If upcoming confirmed bookings exist, the server will reject deletion until those bookings are cancelled.`}
        confirmLabel="Delete Classroom"
      />
    </div>
  );
}
