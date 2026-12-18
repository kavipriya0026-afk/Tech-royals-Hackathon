import { useAuth } from '../context/AuthContext';
import { MAX_BOOKING_HOURS_BY_ROLE, ROLES } from '../utils/constants';

export function useRole() {
  const { role, user } = useAuth();

  return {
    role,
    user,
    isStudent: role === ROLES.STUDENT,
    isFaculty: role === ROLES.FACULTY,
    isStaff: role === ROLES.STAFF,
    isAdmin: role === ROLES.ADMIN,
    canBook: role === ROLES.STUDENT || role === ROLES.FACULTY || role === ROLES.ADMIN,
    maxBookingHours: MAX_BOOKING_HOURS_BY_ROLE[role] || 2,
    hasRole: (allowedRoles) => (role ? allowedRoles.includes(role) : false),
  };
}
