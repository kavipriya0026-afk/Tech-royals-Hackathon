import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Search,
  Send,
  Sparkles,
} from 'lucide-react';
import { useApi } from '../hooks/useApi';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage, roomsApi, ticketsApi } from '../services/api';
import {
  CATEGORY_PRIORITY_SUGGESTION,
  PRIORITY_OPTIONS,
  TICKET_CATEGORIES,
} from '../utils/constants';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { StatusBadge } from '../components/ui/Badge';
import { FileDropzone } from '../components/ui/FileDropzone';
import { Skeleton } from '../components/ui/Skeleton';

const MAX_DESC_CHARS = 500;

export function ReportIssuePage() {
  const [searchParams] = useSearchParams();
  const preselectedRoomId = searchParams.get('room') || '';
  const { toast } = useToast();

  const { data: rooms, loading: roomsLoading } = useApi(() => roomsApi.list(), []);

  const [roomSearch, setRoomSearch] = useState('');
  const [roomId, setRoomId] = useState(preselectedRoomId);
  const [category, setCategory] = useState('Electrical');
  const [priority, setPriority] = useState(CATEGORY_PRIORITY_SUGGESTION.Electrical);
  const [priorityOverridden, setPriorityOverridden] = useState(false);
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState(null);

  const filteredRooms = useMemo(() => {
    const list = Array.isArray(rooms) ? rooms : [];
    const q = roomSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (r) =>
        r.room_code.toLowerCase().includes(q) ||
        r.building.toLowerCase().includes(q) ||
        `floor ${r.floor}`.includes(q)
    );
  }, [rooms, roomSearch]);

  useEffect(() => {
    if (!roomId && filteredRooms.length > 0) {
      setRoomId(preselectedRoomId || filteredRooms[0].id);
    }
  }, [filteredRooms, roomId, preselectedRoomId]);

  const suggestedPriority = CATEGORY_PRIORITY_SUGGESTION[category] || 'LOW';

  function handleCategoryChange(nextCategory) {
    setCategory(nextCategory);
    if (!priorityOverridden) {
      setPriority(CATEGORY_PRIORITY_SUGGESTION[nextCategory] || 'LOW');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    if (!roomId) {
      setFormError('Please choose the affected classroom.');
      return;
    }
    if (description.trim().length < 10) {
      setFormError('Please provide at least 10 characters describing the issue.');
      return;
    }

    const formData = new FormData();
    formData.append('room_id', roomId);
    formData.append('category', category);
    formData.append('priority', priority);
    formData.append('description', description.trim());
    if (photo) {
      formData.append('photo', photo);
    }

    setSubmitting(true);
    try {
      const created = await ticketsApi.create(formData);
      setCreatedTicket(created);
      setDescription('');
      setPhoto(null);
      setPriorityOverridden(false);
      toast.success(
        `Ticket ${created.id} logged`,
        `${created.room_code} · Priority ${created.priority}`,
        {
          action: (
            <Link
              to={`/maintenance?ticket=${created.id}`}
              className="text-xs font-bold text-indigo-600 hover:underline"
            >
              View Ticket →
            </Link>
          ),
        }
      );
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to submit maintenance report.');
      setFormError(msg);
      toast.error('Submission failed', msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Report Infrastructure Issue
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Flag classroom equipment faults, upload evidence photos, and auto-lock unsafe rooms.
        </p>
      </div>

      {createdTicket && (
        <Card className="border-emerald-200 bg-emerald-50/70">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-emerald-900">
                  Issue submitted as {createdTicket.id}
                </p>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Room {createdTicket.room_code} · {createdTicket.category} ({createdTicket.priority})
                </p>
              </div>
            </div>
            <Link to={`/maintenance?ticket=${createdTicket.id}`}>
              <Button size="sm">Open Ticket</Button>
            </Link>
          </div>
        </Card>
      )}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Searchable Room Selector */}
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold text-slate-700">
              Affected Classroom (Search &amp; Select)
            </label>
            {roomsLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  placeholder="Filter by room code (e.g. A-203)..."
                  value={roomSearch}
                  onChange={(e) => {
                    setRoomSearch(e.target.value);
                  }}
                  leftIcon={<Search className="h-4 w-4" />}
                />
                <Select
                  aria-label="Select affected classroom"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                >
                  {filteredRooms.length === 0 ? (
                    <option value="">No rooms match search</option>
                  ) : (
                    filteredRooms.map((rm) => (
                      <option key={rm.id} value={rm.id}>
                        {rm.room_code} · Floor {rm.floor} ({rm.building})
                      </option>
                    ))
                  )}
                </Select>
              </div>
            )}
          </div>

          {/* Category + Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Issue Category"
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              options={TICKET_CATEGORIES}
            />

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="issue-priority" className="text-xs font-semibold text-slate-700">
                  Priority
                </label>
                <span className="inline-flex items-center gap-1 rounded-pill bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                  <Sparkles className="h-3 w-3" />
                  Auto-Suggested: {suggestedPriority}
                </span>
              </div>
              <Select
                id="issue-priority"
                value={priority}
                onChange={(e) => {
                  setPriority(e.target.value);
                  setPriorityOverridden(true);
                }}
                options={PRIORITY_OPTIONS}
              />
            </div>
          </div>

          {/* Auto-suggestion rule helper */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
            <span>
              <strong>Priority Rule:</strong> Electrical/Plumbing → High · AC/Projector → Medium ·
              Furniture/Other → Low (you may override)
            </span>
            <div className="flex items-center gap-2">
              <StatusBadge status={priority} size="xs" />
              {priorityOverridden && priority !== suggestedPriority && (
                <button
                  type="button"
                  onClick={() => {
                    setPriority(suggestedPriority);
                    setPriorityOverridden(false);
                  }}
                  className="text-indigo-600 font-semibold hover:underline"
                >
                  Reset to {suggestedPriority}
                </button>
              )}
            </div>
          </div>

          {/* CRITICAL Room Lock Warning */}
          {priority === 'CRITICAL' && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-control border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900"
            >
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Room Booking Lock Warning</p>
                <p className="mt-0.5">
                  This will automatically lock the room from new bookings until resolved.
                </p>
              </div>
            </div>
          )}

          {/* Description with character counter */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="issue-description" className="text-xs font-semibold text-slate-700">
                Description
              </label>
              <span
                className={`text-[11px] tabular-nums ${
                  description.length > MAX_DESC_CHARS - 40 ? 'text-amber-600 font-semibold' : 'text-slate-400'
                }`}
              >
                {description.length} / {MAX_DESC_CHARS}
              </span>
            </div>
            <textarea
              id="issue-description"
              rows={4}
              maxLength={MAX_DESC_CHARS}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the exact issue, location inside the classroom, and any safety hazards..."
              className="w-full rounded-control border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Image Upload */}
          <FileDropzone file={photo} onChange={setPhoto} />

          {formError && (
            <p
              role="alert"
              className="rounded-control border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
            >
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <Link to="/maintenance">
              <Button variant="secondary">Cancel</Button>
            </Link>
            <Button type="submit" loading={submitting}>
              <Send className="h-4 w-4" />
              Submit Maintenance Ticket
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
