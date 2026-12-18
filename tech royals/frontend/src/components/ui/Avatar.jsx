import { getInitials } from '../../utils/formatters';

const ROLE_AVATAR_BG = {
  STUDENT: 'bg-sky-100 text-sky-700 border-sky-200',
  FACULTY: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  STAFF: 'bg-amber-100 text-amber-800 border-amber-200',
  ADMIN: 'bg-emerald-100 text-emerald-700 border-emerald-200',
};

const SIZE_CLS = {
  sm: 'h-7 w-7 text-xs',
  md: 'h-9 w-9 text-xs',
  lg: 'h-11 w-11 text-sm',
};

export function Avatar({ name, role, size = 'md', className = '' }) {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-full border font-bold shrink-0 ${
        ROLE_AVATAR_BG[role] || 'bg-slate-100 text-slate-700 border-slate-200'
      } ${SIZE_CLS[size] || SIZE_CLS.md} ${className}`}
      aria-label={name || 'User avatar'}
    >
      {getInitials(name)}
    </div>
  );
}
