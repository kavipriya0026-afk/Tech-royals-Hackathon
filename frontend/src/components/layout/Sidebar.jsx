import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  DoorOpen,
  LayoutDashboard,
  MessageSquareWarning,
  Settings2,
  Users,
  X,
} from 'lucide-react';
import { ROLES } from '../../utils/constants';

function getNavItemsForRole(role) {
  const commonDashboard = {
    to: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    roles: [ROLES.STUDENT, ROLES.FACULTY, ROLES.STAFF, ROLES.ADMIN],
  };
  const rooms = {
    to: '/rooms',
    label: 'Rooms & Floor Map',
    icon: DoorOpen,
    roles: [ROLES.STUDENT, ROLES.FACULTY, ROLES.ADMIN],
  };
  const bookings = {
    to: '/bookings',
    label: 'My Bookings',
    icon: CalendarCheck,
    roles: [ROLES.STUDENT, ROLES.FACULTY, ROLES.ADMIN],
  };
  const report = {
    to: '/maintenance/report',
    label: 'Report Issue',
    icon: MessageSquareWarning,
    roles: [ROLES.STUDENT, ROLES.FACULTY, ROLES.ADMIN],
  };
  const maintenance = {
    to: '/maintenance',
    label: role === ROLES.STAFF || role === ROLES.ADMIN ? 'Maintenance Console' : 'My Tickets',
    icon: ClipboardList,
    roles: [ROLES.STUDENT, ROLES.FACULTY, ROLES.STAFF, ROLES.ADMIN],
  };
  const adminRooms = {
    to: '/admin/rooms',
    label: 'Admin Rooms',
    icon: Settings2,
    roles: [ROLES.ADMIN],
  };
  const analytics = {
    to: '/admin/analytics',
    label: 'Analytics',
    icon: BarChart3,
    roles: [ROLES.ADMIN],
  };
  const staffManagement = {
    to: '/admin/staff',
    label: 'Maintenance Staff',
    icon: Users,
    roles: [ROLES.ADMIN],
  };

  return [
    commonDashboard,
    rooms,
    bookings,
    report,
    maintenance,
    adminRooms,
    staffManagement,
    analytics,
  ].filter((item) => !role || item.roles.includes(role));
}

export function Sidebar({ role, collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const navItems = getNavItemsForRole(role);

  const navContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      {/* Brand header */}
      <div
        className={`flex h-16 items-center border-b border-slate-200 px-4 ${
          collapsed && !isMobile ? 'justify-center' : 'justify-between'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-indigo-600 text-white shadow-sm">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <p className="text-sm font-extrabold tracking-tight text-slate-900 truncate">
                CampusFlow
              </p>
              <p className="text-[11px] font-medium text-slate-500 truncate">Academic Ops</p>
            </div>
          )}
        </div>
        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-control p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:inline-flex rounded-control p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* Navigation links */}
      <nav aria-label="Primary navigation" className="flex-1 space-y-1 p-3 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/maintenance'}
              onClick={() => isMobile && onCloseMobile()}
              title={collapsed && !isMobile ? item.label : undefined}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-control px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                  collapsed && !isMobile ? 'justify-center px-2' : ''
                } ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom status legend */}
      {(!collapsed || isMobile) && (
        <div className="border-t border-slate-200 p-3.5">
          <div className="rounded-control bg-slate-50 border border-slate-200/80 p-3 space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Room Legend
            </p>
            <div className="flex items-center justify-between text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Available
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rose-500" /> Booked
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-500" /> Maint.
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop rail */}
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 ${
          collapsed ? 'w-[72px]' : 'w-60'
        }`}
      >
        <div className="sticky top-0 h-screen">{navContent(false)}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full shadow-drawer animate-fadeIn">
            {navContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
