import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Maximize2,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { Drawer } from '../ui/Drawer';
import { StatusBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Select } from '../ui/Select';
import { Stepper } from '../ui/Stepper';
import { PRIORITY_OPTIONS, TICKET_STATUSES } from '../../utils/constants';
import { formatDateTime } from '../../utils/formatters';
import { useRole } from '../../hooks/useRole';
import { extractErrorMessage, ticketsApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const TICKET_STEPS = [
  { key: 'OPEN', label: 'Open' },
  { key: 'ASSIGNED', label: 'Assigned' },
  { key: 'IN_PROGRESS', label: 'In Progress' },
  { key: 'RESOLVED', label: 'Resolved' },
];

export function TicketDrawer({ ticket, isOpen, onClose, staffList = [], onUpdated }) {
  const { user, isAdmin, isStaff } = useRole();
  const { toast } = useToast();

  const [assignedStaffId, setAssignedStaffId] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [resolutionNote, setResolutionNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!ticket) return;
    setAssignedStaffId(ticket.assigned_staff_id || '');
    setPriority(ticket.priority || 'MEDIUM');
    setResolutionNote(ticket.resolution_note || '');
    setLightboxOpen(false);
  }, [ticket]);

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    function onKey(e) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setLightboxOpen(false);
      }
    }
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [lightboxOpen]);

  if (!ticket) return null;

  const isAssignedToMe = ticket.assigned_staff_id === user?.id;
  const currentIdx = TICKET_STATUSES.indexOf(ticket.status);
  const nextStatus =
    currentIdx >= 0 && currentIdx < TICKET_STATUSES.length - 1
      ? TICKET_STATUSES[currentIdx + 1]
      : null;

  const canStaffAdvance = isStaff && isAssignedToMe && nextStatus && ticket.status !== 'RESOLVED';
  const canEditNotes = isAdmin || (isStaff && isAssignedToMe);

  async function applyUpdate(patch, successLabel) {
    setSaving(true);
    try {
      const updated = await ticketsApi.update(ticket.id, patch);
      toast.success('Ticket updated', successLabel || `${ticket.id} saved.`);
      onUpdated?.(updated);
    } catch (err) {
      toast.error('Update failed', extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Drawer
        isOpen={isOpen}
        onClose={onClose}
        title={`${ticket.id} · ${ticket.room_code}`}
        subtitle={`${ticket.building || 'Campus'} · Floor ${ticket.floor || '-'} · ${ticket.category}`}
        width="lg"
      >
        <div className="space-y-6">
          {/* Status + Priority Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={ticket.status} />
              <StatusBadge status={ticket.priority} />
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              Logged {formatDateTime(ticket.created_at)}
            </span>
          </div>

          {/* Step-by-step tracker */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Resolution Progress
            </h4>
            <Stepper steps={TICKET_STEPS} currentStep={ticket.status} />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Issue Description
            </h4>
            <p className="rounded-control border border-slate-200 bg-white p-3.5 text-sm text-slate-700 leading-relaxed">
              {ticket.description}
            </p>
          </div>

          {/* Photo evidence with lightbox */}
          {ticket.photo_url && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Attached Photo
              </h4>
              <div className="relative group overflow-hidden rounded-card border border-slate-200 bg-slate-100">
                <img
                  src={ticket.photo_url}
                  alt={`Issue attachment for ${ticket.id}`}
                  className="max-h-56 w-full object-contain bg-slate-50 cursor-zoom-in"
                  onClick={() => setLightboxOpen(true)}
                />
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Zoom attached image"
                  className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-control bg-slate-900/80 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-900"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  Zoom
                </button>
              </div>
            </div>
          )}

          {/* Reporter & Assignment info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-control border border-slate-200 bg-slate-50/50 p-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Reported By
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-slate-400" />
                {ticket.reporter_name}
              </p>
              <p className="text-xs text-slate-500">{ticket.reporter_email}</p>
            </div>
            <div className="rounded-control border border-slate-200 bg-slate-50/50 p-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Assigned Maintenance Staff
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                <Wrench className="h-3.5 w-3.5 text-slate-400" />
                {ticket.assigned_staff_name || 'Unassigned'}
              </p>
              <p className="text-xs text-slate-500">
                {ticket.assigned_staff_id ? 'Maintenance Operations' : 'Awaiting dispatch'}
              </p>
            </div>
          </div>

          {/* Admin controls */}
          {isAdmin && (
            <div className="rounded-card border border-indigo-100 bg-indigo-50/40 p-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                Admin Dispatch &amp; Triage
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Select
                  label="Assign Maintenance Staff"
                  value={assignedStaffId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setAssignedStaffId(nextId);
                    applyUpdate(
                      { assigned_staff_id: nextId || null },
                      nextId ? 'Maintenance staff assigned' : 'Maintenance staff unassigned'
                    );
                  }}
                >
                  <option value="">Unassigned</option>
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.department})
                    </option>
                  ))}
                </Select>

                <Select
                  label="Priority Override"
                  value={priority}
                  onChange={(e) => {
                    const nextPriority = e.target.value;
                    setPriority(nextPriority);
                    applyUpdate({ priority: nextPriority }, `Priority set to ${nextPriority}`);
                  }}
                >
                  {PRIORITY_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          )}

          {/* Resolution notes + forward status action (Maintenance Staff / Admin) */}
          {canEditNotes && (
            <div className="rounded-card border border-slate-200 bg-white p-4 space-y-3">
              <label
                htmlFor="ticket-resolution-note"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600"
              >
                Resolution / Technician Notes
              </label>
              <textarea
                id="ticket-resolution-note"
                rows={3}
                value={resolutionNote}
                onChange={(e) => setResolutionNote(e.target.value)}
                placeholder="Log inspection findings, parts replaced, or safety clearance details..."
                className="w-full rounded-control border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  loading={saving}
                  onClick={() =>
                    applyUpdate({ resolution_note: resolutionNote }, 'Resolution notes saved')
                  }
                >
                  Save Note
                </Button>

                {(canStaffAdvance || (isAdmin && nextStatus)) && (
                  <Button
                    size="sm"
                    loading={saving}
                    onClick={() =>
                      applyUpdate(
                        { status: nextStatus, resolution_note: resolutionNote },
                        `Moved ticket to ${nextStatus.replace('_', ' ')}`
                      )
                    }
                  >
                    Move to {nextStatus.replace('_', ' ')}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>
          )}

          {isStaff && !isAssignedToMe && ticket.status !== 'RESOLVED' && (
            <p className="rounded-control border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
              View-only: You can only advance tickets assigned directly to you.
            </p>
          )}

          {/* Timestamped History Timeline */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Activity Timeline
            </h4>
            <ol className="space-y-3 border-l-2 border-slate-200 ml-2 pl-4">
              {(ticket.history || []).map((entry, idx) => (
                <li key={idx} className="relative">
                  <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-indigo-600 ring-4 ring-white" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={entry.status} size="xs" />
                    <span className="text-[11px] text-slate-400 tabular-nums inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDateTime(entry.timestamp)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-700">{entry.note}</p>
                  <p className="text-[11px] text-slate-400">by {entry.actor}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Drawer>

      {/* Lightbox Modal */}
      {lightboxOpen && ticket.photo_url && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Ticket image lightbox"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/90 p-4 animate-fadeIn"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={ticket.photo_url}
            alt={`Zoomed issue photo for ${ticket.id}`}
            className="max-h-[88vh] max-w-[92vw] rounded-card object-contain shadow-modal"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
