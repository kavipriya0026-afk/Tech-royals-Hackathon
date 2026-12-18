import { useEffect, useState } from 'react';
import { CalendarCheck, Info } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { ConflictCard } from './ConflictCard';
import { bookingsApi, extractErrorMessage, roomsApi } from '../../services/api';
import { useRole } from '../../hooks/useRole';
import { useToast } from '../../context/ToastContext';
import { timeToMinutes, todayIsoDate } from '../../utils/formatters';

export function BookingModal({
  isOpen,
  onClose,
  initialRoom = null,
  initialSlot = null,
  similarCriteria = null,
  onBooked,
}) {
  const { role, maxBookingHours } = useRole();
  const { toast } = useToast();

  const [rooms, setRooms] = useState([]);
  const [roomId, setRoomId] = useState('');
  const [date, setDate] = useState(todayIsoDate());
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:00');
  const [purpose, setPurpose] = useState('');
  const [validationError, setValidationError] = useState('');
  const [conflictData, setConflictData] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setValidationError('');
    setConflictData(null);

    const nextDate = initialSlot?.date || todayIsoDate();
    const nextStart = initialSlot?.startTime || '10:00';
    const nextEnd = initialSlot?.endTime || '11:00';
    setDate(nextDate);
    setStartTime(nextStart);
    setEndTime(nextEnd);
    setPurpose(initialSlot?.purpose || '');

    roomsApi
      .list({ date: nextDate, start_time: nextStart, end_time: nextEnd })
      .then((list) => {
        const safeList = Array.isArray(list) ? list : [];
        setRooms(safeList);
        if (initialRoom?.id) {
          setRoomId(initialRoom.id);
        } else if (similarCriteria) {
          const match = safeList.find(
            (r) =>
              r.slot_status === 'AVAILABLE' &&
              r.capacity >= (similarCriteria.capacity || 0) &&
              (similarCriteria.facilities || []).every((f) => r.facilities.includes(f))
          );
          setRoomId(match?.id || safeList[0]?.id || '');
        } else if (safeList.length > 0) {
          setRoomId((prev) => prev || safeList[0].id);
        }
      })
      .catch(() => {});
  }, [isOpen, initialRoom, initialSlot, similarCriteria]);

  function validateInputs(targetDate, targetStart, targetEnd, targetPurpose, targetRoomId) {
    if (!targetRoomId) return 'Please select a classroom.';
    if (!targetDate) return 'Please choose a booking date.';
    if (!targetStart || !targetEnd) return 'Please enter start and end times.';

    const startMin = timeToMinutes(targetStart);
    const endMin = timeToMinutes(targetEnd);
    if (endMin <= startMin) {
      return 'End time must be after start time.';
    }

    const durationHours = (endMin - startMin) / 60;
    if (durationHours > maxBookingHours) {
      return `${role} accounts may book at most ${maxBookingHours} hours per reservation.`;
    }

    const slotStartDateTime = new Date(`${targetDate}T${targetStart}:00`);
    if (slotStartDateTime.getTime() < Date.now() - 60 * 1000) {
      return 'Cannot book a slot in the past. Choose a future date or time.';
    }

    if (!targetPurpose.trim() || targetPurpose.trim().length < 4) {
      return 'Please describe the session purpose (at least 4 characters).';
    }
    return '';
  }

  async function submitBookingPayload(payload) {
    setSubmitting(true);
    setConflictData(null);
    try {
      const created = await bookingsApi.create(payload);
      toast.success(
        `Booked ${created.room_code}`,
        `${created.date} · ${created.start_time}–${created.end_time}`
      );
      onBooked?.(created);
      onClose();
    } catch (err) {
      if (err?.response?.status === 409) {
        setConflictData(err.response.data);
      } else {
        const msg = extractErrorMessage(err, 'Could not complete reservation.');
        setValidationError(msg);
        toast.error('Booking failed', msg);
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errMsg = validateInputs(date, startTime, endTime, purpose, roomId);
    if (errMsg) {
      setValidationError(errMsg);
      return;
    }
    setValidationError('');
    submitBookingPayload({
      room_id: roomId,
      date,
      start_time: startTime,
      end_time: endTime,
      purpose: purpose.trim(),
    });
  }

  function handleAlternativeRebook(suggestion) {
    const altRoomId = suggestion.room?.id;
    const nextStart = suggestion.start_time || startTime;
    const nextEnd = suggestion.end_time || endTime;
    if (!altRoomId) return;

    setRoomId(altRoomId);
    setStartTime(nextStart);
    setEndTime(nextEnd);
    submitBookingPayload({
      room_id: altRoomId,
      date,
      start_time: nextStart,
      end_time: nextEnd,
      purpose: purpose.trim() || 'Rescheduled Campus Session',
    });
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Reserve Classroom"
      subtitle={`Role limit: up to ${maxBookingHours} hours per booking (${role})`}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-start gap-2 rounded-control border border-indigo-100 bg-indigo-50/70 px-3 py-2 text-xs text-indigo-800">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-indigo-600" aria-hidden="true" />
          <span>
            {similarCriteria
              ? `Matched rooms with ${similarCriteria.capacity}+ seats${
                  similarCriteria.facilities?.length
                    ? ` & ${similarCriteria.facilities.join(', ')}`
                    : ''
                }.`
              : 'Tip: Booking an already reserved slot automatically suggests nearby alternatives.'}
          </span>
        </div>

        <Select
          label="Classroom"
          value={roomId}
          onChange={(e) => {
            setRoomId(e.target.value);
            setConflictData(null);
          }}
        >
          {rooms.map((rm) => (
            <option key={rm.id} value={rm.id}>
              {rm.room_code} · Floor {rm.floor} ({rm.capacity} seats)
              {rm.slot_status && rm.slot_status !== 'AVAILABLE' ? ` — ${rm.slot_status}` : ''}
            </option>
          ))}
        </Select>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Input
            label="Date"
            type="date"
            value={date}
            min={todayIsoDate()}
            onChange={(e) => {
              setDate(e.target.value);
              setConflictData(null);
            }}
          />
          <Input
            label="Start Time"
            type="time"
            value={startTime}
            onChange={(e) => {
              setStartTime(e.target.value);
              setConflictData(null);
            }}
          />
          <Input
            label="End Time"
            type="time"
            value={endTime}
            onChange={(e) => {
              setEndTime(e.target.value);
              setConflictData(null);
            }}
          />
        </div>

        <div>
          <label htmlFor="booking-purpose" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Session Purpose
          </label>
          <textarea
            id="booking-purpose"
            rows={2}
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="e.g., CS204 Systems Lab Review or Robotics Club Workshop"
            className="w-full rounded-control border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {validationError && (
          <p role="alert" className="rounded-control bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
            {validationError}
          </p>
        )}

        <ConflictCard
          conflictData={conflictData}
          onSelectSuggestion={handleAlternativeRebook}
          submitting={submitting}
        />

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            <CalendarCheck className="h-4 w-4" />
            Confirm Reservation
          </Button>
        </div>
      </form>
    </Modal>
  );
}
