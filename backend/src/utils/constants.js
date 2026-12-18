export const ROLES = ['STUDENT', 'FACULTY', 'STAFF', 'ADMIN'];
export const PUBLIC_REGISTER_ROLES = ['STUDENT', 'FACULTY'];

export const ROOM_STATUSES = ['AVAILABLE', 'MAINTENANCE'];

export const FACILITIES = ['Projector', 'AC', 'Smartboard', 'Lab PCs', 'Mic/Audio'];

export const TICKET_CATEGORIES = [
  'Electrical',
  'Projector/AV',
  'AC/HVAC',
  'Furniture',
  'Plumbing',
  'Other',
];

export const TICKET_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
export const TICKET_STATUSES = ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED'];

export const CATEGORY_AUTO_PRIORITY = {
  Electrical: 'HIGH',
  Plumbing: 'HIGH',
  'AC/HVAC': 'MEDIUM',
  'Projector/AV': 'MEDIUM',
  Furniture: 'LOW',
  Other: 'LOW',
};

export const MAX_BOOKING_HOURS = {
  STUDENT: 2,
  FACULTY: 4,
  ADMIN: 8,
  STAFF: 2,
};
