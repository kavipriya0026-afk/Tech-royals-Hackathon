import { Link, Outlet } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useRole } from '../hooks/useRole';
import { Button } from '../components/ui/Button';

export function RoleRoute({ allowedRoles }) {
  const { role, hasRole } = useRole();

  if (!hasRole(allowedRoles)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-4">
        <div className="max-w-md w-full rounded-card border border-slate-200 bg-white p-8 text-center shadow-card">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">Insufficient permissions</h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Your current role (<span className="font-semibold text-slate-800">{role}</span>) does not
            have access to this section. Required role:{' '}
            <span className="font-semibold text-slate-800">{allowedRoles.join(' or ')}</span>.
          </p>
          <div className="mt-6 flex justify-center">
            <Link to="/dashboard">
              <Button variant="secondary">
                <ArrowLeft className="h-4 w-4" />
                Return to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
