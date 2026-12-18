import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  Bell,
  Building,
  Calendar,
  Clock,
  LogOut,
  Menu,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSlot } from '../../context/SlotContext';
import { useToast } from '../../context/ToastContext';
import { BUILDINGS, DEMO_ACCOUNTS, ROLE_LABELS } from '../../utils/constants';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { ticketsApi } from '../../services/api';

const ROLE_PILL_TONE = {
  STUDENT: 'sky',
  FACULTY: 'indigo',
  STAFF: 'amber',
  ADMIN: 'emerald',
};

export function TopBar({ onOpenMobileNav }) {
  const { user, role, demoLogin, logout } = useAuth();
  const { building, setBuilding, date, setDate, startTime, setStartTime, endTime, setEndTime } =
    useSlot();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const roleRef = useRef(null);
  const bellRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    ticketsApi
      .list()
      .then((list) => {
        if (!mounted || !Array.isArray(list)) return;
        const criticalOrOpen = list.filter((t) => t.status !== 'RESOLVED').slice(0, 4);
        setAlerts(criticalOrOpen);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [role]);

  useEffect(() => {
    function handleOutside(e) {
      if (roleRef.current && !roleRef.current.contains(e.target)) setRoleMenuOpen(false);
      if (bellRef.current && !bellRef.current.contains(e.target)) setBellOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  async function handleSwitchRole(nextRole) {
    setRoleMenuOpen(false);
    try {
      const switched = await demoLogin(nextRole);
      toast.success(`Switched to ${ROLE_LABELS[nextRole]}`, `Signed in as ${switched.name}`);
      navigate('/dashboard');
    } catch {
      toast.error('Role switch failed', 'Unable to switch demo session.');
    }
  }

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 lg:px-6">
        {/* Left: mobile menu + quick slot bar */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="inline-flex lg:hidden rounded-control border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* Building selector */}
          <div className="hidden sm:flex items-center gap-1.5 rounded-control border border-slate-200 bg-slate-50 px-2.5 py-1.5">
            <Building className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
            <label htmlFor="topbar-building" className="sr-only">
              Building
            </label>
            <select
              id="topbar-building"
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none pr-1"
            >
              {BUILDINGS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* Quick date + time-slot picker */}
          <div className="hidden xl:flex items-center gap-1.5 rounded-control border border-slate-200 bg-slate-50 px-2.5 py-1.5">
            <Calendar className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <label htmlFor="topbar-date" className="sr-only">
              Slot Date
            </label>
            <input
              id="topbar-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-800 tabular-nums focus:outline-none"
            />
            <span className="text-slate-300">|</span>
            <Clock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <label htmlFor="topbar-start" className="sr-only">
              Slot Start Time
            </label>
            <input
              id="topbar-start"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-800 tabular-nums focus:outline-none"
            />
            <span className="text-xs text-slate-400">–</span>
            <label htmlFor="topbar-end" className="sr-only">
              Slot End Time
            </label>
            <input
              id="topbar-end"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-800 tabular-nums focus:outline-none"
            />
          </div>
        </div>

        {/* Right: alerts, user info, switch demo role, logout */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Notification / conflict bell */}
          <div className="relative" ref={bellRef}>
            <button
              type="button"
              onClick={() => setBellOpen((o) => !o)}
              aria-label="Notifications and room alerts"
              aria-expanded={bellOpen}
              className="relative rounded-control border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            >
              <Bell className="h-4 w-4" />
              {alerts.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white tabular-nums">
                  {alerts.length}
                </span>
              )}
            </button>

            {bellOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-card border border-slate-200 bg-white p-3 shadow-modal z-40">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
                  <p className="text-xs font-bold text-slate-900">Active Campus Alerts</p>
                  <span className="text-[11px] text-slate-500 tabular-nums">
                    {alerts.length} active
                  </span>
                </div>
                {alerts.length === 0 ? (
                  <p className="py-4 text-center text-xs text-slate-500">All clear across campus.</p>
                ) : (
                  <ul className="space-y-2 max-h-64 overflow-y-auto">
                    {alerts.map((al) => (
                      <li key={al.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setBellOpen(false);
                            navigate('/maintenance');
                          }}
                          className="w-full flex items-start gap-2.5 rounded-control p-2 text-left hover:bg-slate-50"
                        >
                          {al.priority === 'CRITICAL' ? (
                            <ShieldAlert className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                          ) : (
                            <Wrench className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-slate-900 truncate">
                              {al.room_code} · {al.category}
                            </p>
                            <p className="text-[11px] text-slate-500 line-clamp-2">
                              {al.description}
                            </p>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Switch Demo Role */}
          <div className="relative" ref={roleRef}>
            <button
              type="button"
              onClick={() => setRoleMenuOpen((o) => !o)}
              aria-expanded={roleMenuOpen}
              className="inline-flex items-center gap-1.5 rounded-control border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
              <span className="hidden sm:inline">Switch Demo Role</span>
            </button>

            {roleMenuOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-card border border-slate-200 bg-white p-1.5 shadow-modal z-40">
                <p className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Instant Demo Switch
                </p>
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.role}
                    type="button"
                    onClick={() => handleSwitchRole(acc.role)}
                    className={`w-full flex items-center justify-between rounded-control px-2.5 py-2 text-left text-xs transition-colors ${
                      role === acc.role
                        ? 'bg-indigo-50 text-indigo-700 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{ROLE_LABELS[acc.role]}</span>
                    <span className="text-[10px] text-slate-400">{acc.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* User pill */}
          <div className="hidden md:flex items-center gap-2.5 pl-1 border-l border-slate-200">
            <Avatar name={user?.name} role={role} size="sm" />
            <div className="leading-tight">
              <p className="text-xs font-semibold text-slate-900 max-w-[120px] truncate">
                {user?.name}
              </p>
              <Badge tone={ROLE_PILL_TONE[role] || 'neutral'} className="mt-0.5 !px-1.5 !py-0 !text-[10px]">
                {role}
              </Badge>
            </div>
          </div>

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Log out"
            title="Log out"
            className="inline-flex items-center gap-1.5 rounded-control border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
