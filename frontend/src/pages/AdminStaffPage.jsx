import { useState } from 'react';
import { AlertTriangle, RefreshCw, UserPlus, Users } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage, usersApi } from '../services/api';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Table } from '../components/ui/Table';
import { TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';

const EMPTY_FORM = {
  name: '',
  email: '',
  department: '',
  employee_id: '',
  password: '',
};

export function AdminStaffPage() {
  const { toast } = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const {
    data: staff,
    loading,
    error,
    refetch,
  } = useApi(() => usersApi.list({ role: 'STAFF' }), []);

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    if (form.name.trim().length < 2) {
      setFormError('Name must contain at least 2 characters.');
      return;
    }
    if (form.password.length < 6) {
      setFormError('Temporary password must contain at least 6 characters.');
      return;
    }

    setSaving(true);
    try {
      const created = await usersApi.createStaff({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        department: form.department.trim(),
        employee_id: form.employee_id.trim(),
      });
      setForm(EMPTY_FORM);
      toast.success('Maintenance staff added', `${created.name} can now sign in.`);
      await refetch();
    } catch (err) {
      const message = extractErrorMessage(err, 'Could not add maintenance staff.');
      setFormError(message);
      toast.error('Maintenance staff creation failed', message);
    } finally {
      setSaving(false);
    }
  }

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (member) => (
        <div>
          <p className="font-semibold text-slate-900">{member.name}</p>
          {member.employee_id && (
            <p className="text-xs text-slate-500">ID: {member.employee_id}</p>
          )}
        </div>
      ),
    },
    { key: 'email', header: 'Email' },
    { key: 'department', header: 'Department', render: (member) => member.department || '—' },
    {
      key: 'open_ticket_count',
      header: 'Open Tickets',
      align: 'right',
      render: (member) => member.open_ticket_count ?? 0,
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Maintenance Staff Management
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Add maintenance staff accounts and view their current workload.
        </p>
      </div>

      <Card>
        <div className="mb-4 flex items-center gap-2">
          <UserPlus className="h-4 w-4 text-indigo-600" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-900">Add Maintenance Staff Member</h2>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Full Name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={100}
              value={form.name}
              onChange={(event) => updateForm('name', event.target.value)}
            />
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(event) => updateForm('email', event.target.value)}
            />
            <Input
              label="Department"
              value={form.department}
              onChange={(event) => updateForm('department', event.target.value)}
            />
            <Input
              label="Employee ID (optional)"
              value={form.employee_id}
              onChange={(event) => updateForm('employee_id', event.target.value)}
            />
            <Input
              label="Temporary Password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              hint="At least 6 characters. Share it with the maintenance staff member securely."
              value={form.password}
              onChange={(event) => updateForm('password', event.target.value)}
            />
          </div>
          {formError && (
            <p
              role="alert"
              className="rounded-control border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
            >
              {formError}
            </p>
          )}
          <div className="flex justify-end">
            <Button type="submit" loading={saving}>
              <UserPlus className="h-4 w-4" />
              Add Maintenance Staff Member
            </Button>
          </div>
        </form>
      </Card>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900">Maintenance Staff</h2>
          <Button variant="secondary" size="sm" onClick={refetch} disabled={loading}>
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        </div>

        {error && (
          <Card className="border-rose-200 bg-rose-50/70">
            <div className="flex items-center gap-2 text-sm text-rose-800">
              <AlertTriangle className="h-4 w-4 text-rose-600" aria-hidden="true" />
              <span>{error}</span>
            </div>
          </Card>
        )}

        {loading ? (
          <TableSkeleton rows={4} />
        ) : (
          <Table
            columns={columns}
            data={Array.isArray(staff) ? staff : []}
            emptyState={
              <EmptyState
                icon={Users}
                title="No maintenance staff yet"
                description="Add a maintenance staff member using the form above."
              />
            }
          />
        )}
      </section>
    </div>
  );
}
