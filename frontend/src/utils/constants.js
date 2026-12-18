export const ROLES = {
  STUDENT: 'STUDENT',
  FACULTY: 'FACULTY',
  STAFF: 'STAFF',
  ADMIN: 'ADMIN',
};

export const ROLE_LABELS = {
  STUDENT: 'Student',
  FACULTY: 'Faculty',
  STAFF: 'Maintenance Staff',
  ADMIN: 'Administrator',
};

export const MAX_BOOKING_HOURS_BY_ROLE = {
  STUDENT: 2,
  FACULTY: 4,
  ADMIN: 8,
  STAFF: 2,
};

export const BUILDINGS = ['Academic Block A', 'Academic Block B', 'Engineering Wing C'];

export const FLOORS = [1, 2, 3];

export const FACILITIES = [
  'Projector',
  'AC',
  'Smartboard',
  'Lab PCs',
  'Mic/Audio',
];

export const TICKET_CATEGORIES = [
  'Electrical',
  'Projector/AV',
  'AC/HVAC',
  'Furniture',
  'Plumbing',
  'Other',
];

export const CATEGORY_PRIORITY_SUGGESTION = {
  Electrical: 'HIGH',
  Plumbing: 'HIGH',
  'AC/HVAC': 'MEDIUM',
  'Projector/AV': 'MEDIUM',
  Furniture: 'LOW',
  Other: 'LOW',
};

export const PRIORITY_OPTIONS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

export const TICKET_STATUSES = ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED'];

export const ROOM_STATUSES = ['AVAILABLE', 'BOOKED', 'MAINTENANCE', 'CONFLICT'];

export const DEMO_ACCOUNTS = [
  {
    role: 'STUDENT',
    name: 'Aarav Sharma',
    email: 'student@campus.edu',
    password: 'demo123',
    department: 'Computer Science',
    description: 'Search rooms, book study slots (up to 2h), and report classroom issues.',
  },
  {
    role: 'FACULTY',
    name: 'Dr. Priya Nair',
    email: 'faculty@campus.edu',
    password: 'demo123',
    department: 'Electrical Engineering',
    description: 'Reserve lecture halls (up to 4h), manage sessions, and flag AV faults.',
  },
  {
    role: 'STAFF',
    name: 'Rohan Kulkarni',
    email: 'staff@campus.edu',
    password: 'demo123',
    department: 'Campus Facilities & Ops',
    description: 'View assigned work orders, update progress, and log resolution notes.',
  },
  {
    role: 'ADMIN',
    name: 'Meera Deshmukh',
    email: 'admin@campus.edu',
    password: 'demo123',
    department: 'Campus Operations',
    description: 'Full control over rooms, ticket assignments, analytics, and CSV exports.',
  },
];
