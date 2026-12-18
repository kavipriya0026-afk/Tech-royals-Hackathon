import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Filter,
  LayoutGrid,
  Map,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { useSlot } from '../context/SlotContext';
import { useApi } from '../hooks/useApi';
import { useDebounce } from '../hooks/useDebounce';
import { useRole } from '../hooks/useRole';
import { roomsApi } from '../services/api';
import { BUILDINGS, FACILITIES, FLOORS, ROOM_STATUSES } from '../utils/constants';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Chip } from '../components/ui/Chip';
import { Tabs } from '../components/ui/Tabs';
import { Drawer } from '../components/ui/Drawer';
import { CardSkeletonGrid } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { RoomCard } from '../components/rooms/RoomCard';
import { FloorMapGrid } from '../components/rooms/FloorMapGrid';
import { RoomDetailDrawer } from '../components/rooms/RoomDetailDrawer';
import { BookingModal } from '../components/bookings/BookingModal';

export function RoomsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { building, setBuilding, date, setDate, startTime, setStartTime, endTime, setEndTime } =
    useSlot();
  const { canBook } = useRole();

  const [viewMode, setViewMode] = useState(() =>
    searchParams.get('view') === 'map' ? 'map' : 'grid'
  );
  const [floor, setFloor] = useState('ALL');
  const [minCapacity, setMinCapacity] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 220);
  const [selectedFacilities, setSelectedFacilities] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [detailRoom, setDetailRoom] = useState(null);
  const [bookingRoom, setBookingRoom] = useState(null);
  const [bookingOpen, setBookingOpen] = useState(false);

  const {
    data: rooms,
    loading,
    error,
    refetch,
  } = useApi(
    () =>
      roomsApi.list({
        date,
        start_time: startTime,
        end_time: endTime,
        building,
        floor: floor === 'ALL' ? undefined : floor,
        min_capacity: minCapacity || undefined,
        facilities: selectedFacilities.length > 0 ? selectedFacilities.join(',') : undefined,
      }),
    [date, startTime, endTime, building, floor, minCapacity, selectedFacilities]
  );

  const filteredRooms = useMemo(() => {
    const list = Array.isArray(rooms) ? rooms : [];
    return list.filter((rm) => {
      if (debouncedSearch.trim()) {
        const q = debouncedSearch.trim().toLowerCase();
        const matchCode = rm.room_code?.toLowerCase().includes(q);
        const matchBldg = rm.building?.toLowerCase().includes(q);
        if (!matchCode && !matchBldg) return false;
      }
      if (statusFilter !== 'ALL') {
        const effective = rm.slot_status || rm.status;
        if (effective !== statusFilter) return false;
      }
      return true;
    });
  }, [rooms, debouncedSearch, statusFilter]);

  const activeFilterCount =
    (minCapacity ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0) +
    selectedFacilities.length +
    (statusFilter !== 'ALL' ? 1 : 0);

  function clearAllFilters() {
    setMinCapacity('');
    setSearchQuery('');
    setSelectedFacilities([]);
    setStatusFilter('ALL');
    setFloor('ALL');
  }

  function toggleFacility(fac) {
    setSelectedFacilities((prev) =>
      prev.includes(fac) ? prev.filter((item) => item !== fac) : [...prev, fac]
    );
  }

  function handleViewToggle(nextView) {
    setViewMode(nextView);
    if (nextView === 'map') {
      setSearchParams({ view: 'map' }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  }

  const floorTabs = [
    { key: 'ALL', label: 'All Floors' },
    ...FLOORS.map((f) => ({ key: String(f), label: `Floor ${f}` })),
  ];

  const filterControls = (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Input
          label="Search Room Code"
          placeholder="e.g., A-101 or A-20"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          leftIcon={<Search className="h-4 w-4" />}
        />
        <Input
          label="Minimum Capacity"
          type="number"
          min="1"
          placeholder="e.g., 40"
          value={minCapacity}
          onChange={(e) => setMinCapacity(e.target.value)}
        />
        <Select
          label="Status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Statuses</option>
          {ROOM_STATUSES.filter((s) => s !== 'CONFLICT').map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </Select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 mr-1">Facilities:</span>
          {FACILITIES.map((fac) => (
            <Chip
              key={fac}
              label={fac}
              selected={selectedFacilities.includes(fac)}
              onClick={() => toggleFacility(fac)}
            />
          ))}
        </div>

        {activeFilterCount > 0 && (
          <Button variant="ghost" size="xs" onClick={clearAllFilters}>
            <X className="h-3.5 w-3.5" />
            Clear all ({activeFilterCount})
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Page Title & View Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Classroom Availability
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Inspect floor-by-floor status, check facility specs, and reserve open time slots.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="md:hidden"
            onClick={() => setMobileFiltersOpen(true)}
          >
            <Filter className="h-4 w-4" />
            Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
          </Button>

          <div className="inline-flex rounded-control border border-slate-200 bg-white p-1 shadow-sm">
            <button
              type="button"
              onClick={() => handleViewToggle('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'grid'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => handleViewToggle('map')}
              aria-pressed={viewMode === 'map'}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'map'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Map className="h-3.5 w-3.5" />
              Floor Map
            </button>
          </div>
        </div>
      </div>

      {/* Slot Bar */}
      <Card padding="p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1">
            <Select
              label="Building"
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
              options={BUILDINGS}
            />
            <Input
              label="Date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <Input
              label="Start Time"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
            <Input
              label="End Time"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>
          <Tabs tabs={floorTabs} activeKey={floor} onChange={setFloor} />
        </div>
      </Card>

      {/* Desktop Filter Bar */}
      <Card padding="p-4" className="hidden md:block">
        {filterControls}
      </Card>

      {/* Mobile Filters Sheet */}
      <Drawer
        isOpen={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filter Classrooms"
        footer={
          <div className="flex w-full justify-between gap-2">
            <Button variant="ghost" onClick={clearAllFilters}>
              Clear all
            </Button>
            <Button onClick={() => setMobileFiltersOpen(false)}>
              Show {filteredRooms.length} rooms
            </Button>
          </div>
        }
      >
        {filterControls}
      </Drawer>

      {/* Error */}
      {error && (
        <Card className="border-rose-200 bg-rose-50/70">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-rose-800">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
              <span>{error}</span>
            </div>
            <Button variant="secondary" size="sm" onClick={refetch}>
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        </Card>
      )}

      {/* Content */}
      {loading ? (
        <CardSkeletonGrid count={6} />
      ) : filteredRooms.length === 0 ? (
        <EmptyState
          title="No classrooms match these filters"
          description="Try widening your capacity threshold, switching floors, or clearing facility chips."
          action={
            <Button variant="secondary" onClick={clearAllFilters}>
              Clear all filters
            </Button>
          }
        />
      ) : viewMode === 'map' ? (
        <FloorMapGrid rooms={filteredRooms} onSelectRoom={(rm) => setDetailRoom(rm)} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              canBook={canBook}
              onOpenDetail={(rm) => setDetailRoom(rm)}
              onBook={(rm) => {
                setBookingRoom(rm);
                setBookingOpen(true);
              }}
            />
          ))}
        </div>
      )}

      <RoomDetailDrawer
        room={detailRoom}
        isOpen={Boolean(detailRoom)}
        onClose={() => setDetailRoom(null)}
        slotDate={date}
        onBook={(rm) => {
          setBookingRoom(rm);
          setBookingOpen(true);
        }}
      />

      <BookingModal
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
        initialRoom={bookingRoom}
        initialSlot={{ date, startTime, endTime }}
        onBooked={refetch}
      />
    </div>
  );
}
