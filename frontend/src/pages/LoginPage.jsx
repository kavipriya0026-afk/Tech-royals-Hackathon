import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Building2,
  Eye,
  EyeOff,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wrench,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../services/api';
import { DEMO_ACCOUNTS, ROLE_LABELS } from '../utils/constants';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { DevMockBanner } from '../components/layout/DevMockBanner';

const ROLE_ICONS = {
  STUDENT: GraduationCap,
  FACULTY: UserCheck,
  STAFF: Wrench,
  ADMIN: ShieldCheck,
};

const PREVIEW_TILES = [
  { code: 'A-101', status: 'BOOKED', floor: 'F1' },
  { code: 'A-102', status: 'AVAILABLE', floor: 'F1' },
  { code: 'A-103', status: 'AVAILABLE', floor: 'F1' },
  { code: 'A-105', status: 'MAINTENANCE', floor: 'F1' },
  { code: 'A-201', status: 'BOOKED', floor: 'F2' },
  { code: 'A-202', status: 'AVAILABLE', floor: 'F2' },
  { code: 'A-203', status: 'MAINTENANCE', floor: 'F2' },
  { code: 'A-205', status: 'AVAILABLE', floor: 'F2' },
  { code: 'A-301', status: 'AVAILABLE', floor: 'F3' },
  { code: 'A-302', status: 'AVAILABLE', floor: 'F3' },
  { code: 'A-303', status: 'BOOKED', floor: 'F3' },
  { code: 'A-304', status: 'AVAILABLE', floor: 'F3' },
];

export function LoginPage() {
  const { isAuthenticated, login, register, demoLogin, loading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const fromPath =
    (location.state?.from?.pathname || '/dashboard') + (location.state?.from?.search || '');

  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('STUDENT');
  const [department, setDepartment] = useState('');
  const [formError, setFormError] = useState('');
  const [activeTick, setActiveTick] = useState(0);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(fromPath, { replace: true });
    }
  }, [isAuthenticated, navigate, fromPath]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveTick((t) => (t + 1) % PREVIEW_TILES.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    if (!email.trim() || !email.includes('@')) {
      setFormError('Please enter a valid campus email address.');
      return;
    }
    if (!password || password.length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'signup') {
      if (!name.trim()) {
        setFormError('Full name is required to create an account.');
        return;
      }
      if (!department.trim()) {
        setFormError('Please enter your department.');
        return;
      }
    }

    try {
      const signedInUser =
        mode === 'login'
          ? await login({ email: email.trim(), password })
          : await register({
              name: name.trim(),
              email: email.trim(),
              password,
              role,
              department: department.trim(),
            });

      toast.success(`Welcome, ${signedInUser.name}`, `Signed in as ${signedInUser.role}`);
      navigate(fromPath, { replace: true });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Authentication failed.');
      setFormError(msg);
      toast.error('Sign in failed', msg);
    }
  }

  async function handleInstantDemo(accRole) {
    setFormError('');
    try {
      const signedInUser = await demoLogin(accRole);
      toast.success(`Demo Login: ${signedInUser.name}`, `Role: ${signedInUser.role}`);
      navigate(fromPath, { replace: true });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Demo sign-in failed.');
      setFormError(msg);
      toast.error('Demo login failed', msg);
    }
  }

  function handlePrefill(acc) {
    setMode('login');
    setEmail(acc.email);
    setPassword(acc.password);
    setFormError('');
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <DevMockBanner />
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Left panel: Branding + animated floor preview */}
        <section className="relative lg:col-span-5 bg-slate-900 text-white p-8 sm:p-12 flex flex-col justify-between overflow-hidden">
          <div
            className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-indigo-600/25 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative z-10 space-y-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-card bg-indigo-600 shadow-lg">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight">CampusFlow</h1>
                <p className="text-xs text-slate-400">
                  Integrated Classroom &amp; Maintenance Operations
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-pill border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-200">
                <Sparkles className="h-3.5 w-3.5" />
                Live Campus Availability &amp; Triage
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                See every floor at a glance. Book conflict-free rooms. Resolve faults faster.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed max-w-md">
                One workspace for students, faculty, maintenance engineers, and campus operations
                with automated conflict detection and critical room locks.
              </p>
            </div>

            {/* Animated floor-availability preview card */}
            <div className="rounded-card border border-slate-700/80 bg-slate-800/80 p-5 shadow-modal backdrop-blur">
              <div className="flex items-center justify-between mb-3.5">
                <div>
                  <p className="text-xs font-bold text-white">Academic Block A · Live Floor Grid</p>
                  <p className="text-[11px] text-slate-400">Real-time status synchronization</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  Live
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {PREVIEW_TILES.map((tile, idx) => {
                  const isHighlighted = idx === activeTick;
                  const tone =
                    tile.status === 'AVAILABLE'
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                      : tile.status === 'BOOKED'
                      ? 'border-rose-500/40 bg-rose-500/15 text-rose-200'
                      : 'border-amber-500/50 bg-amber-500/20 text-amber-200';
                  return (
                    <div
                      key={tile.code}
                      className={`rounded-control border px-2.5 py-2 transition-all duration-300 ${tone} ${
                        isHighlighted ? 'ring-2 ring-indigo-400 scale-[1.03]' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold tabular-nums">{tile.code}</span>
                        <span className="text-[9px] opacity-75">{tile.floor}</span>
                      </div>
                      <p className="mt-1 text-[9px] font-semibold uppercase tracking-wide truncate">
                        {tile.status === 'MAINTENANCE' ? 'Maint.' : tile.status}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3.5 flex flex-wrap items-center gap-4 text-[11px] text-slate-300 pt-3 border-t border-slate-700/80">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" /> Available
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-rose-400" /> Booked
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-400" /> Maintenance Lock
                </span>
              </div>
            </div>
          </div>

          <p className="relative z-10 mt-8 text-xs text-slate-500">
            CampusFlow Hackathon Edition · Academic Complex Operations
          </p>
        </section>

        {/* Right panel: Auth form + One-Click Demo Role cards */}
        <section className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10 lg:p-12">
          <div className="w-full max-w-xl space-y-6">
            <div className="rounded-card border border-slate-200 bg-white p-6 sm:p-8 shadow-card">
              {/* Toggle */}
              <div className="flex items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    {mode === 'login' ? 'Sign in to CampusFlow' : 'Create Campus Account'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {mode === 'login'
                      ? 'Enter your campus credentials or pick a demo role below.'
                      : 'Register as a Student or Faculty member.'}
                  </p>
                </div>
                <div className="inline-flex rounded-control border border-slate-200 bg-slate-100 p-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setFormError('');
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup');
                      setFormError('');
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      mode === 'signup' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {mode === 'signup' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <Input
                      label="Full Name"
                      placeholder="Aarav Sharma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                    <Select
                      label="Campus Role"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      options={[
                        { value: 'STUDENT', label: 'Student (max 2h booking)' },
                        { value: 'FACULTY', label: 'Faculty (max 4h booking)' },
                      ]}
                    />
                  </div>
                )}

                <Input
                  label="Campus Email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@campus.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />

                {mode === 'signup' && (
                  <Input
                    label="Department"
                    placeholder="Computer Science & Engineering"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  />
                )}

                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="p-1 text-slate-400 hover:text-slate-700"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  }
                />

                {formError && (
                  <p
                    role="alert"
                    className="rounded-control border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
                  >
                    {formError}
                  </p>
                )}

                <Button type="submit" loading={loading} className="w-full" size="lg">
                  {mode === 'login' ? 'Sign In' : 'Create Account'}
                </Button>
              </form>
            </div>

            {/* Four One-Click Demo Role cards */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  One-Click Demo Roles (password: demo123)
                </h3>
                <span className="text-[11px] text-slate-400">Instant login or pre-fill</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DEMO_ACCOUNTS.map((acc) => {
                  const Icon = ROLE_ICONS[acc.role] || GraduationCap;
                  return (
                    <div
                      key={acc.role}
                      className="flex flex-col justify-between rounded-card border border-slate-200 bg-white p-4 shadow-card hover:border-indigo-300 transition-colors"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="flex h-8 w-8 items-center justify-center rounded-control bg-indigo-50 text-indigo-600">
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div>
                              <p className="text-xs font-bold text-slate-900">
                                {acc.role === 'STAFF' ? ROLE_LABELS.STAFF : acc.role}
                              </p>
                              <p className="text-[11px] text-slate-500">{acc.email}</p>
                            </div>
                          </div>
                        </div>
                        <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                          {acc.description}
                        </p>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center gap-2">
                        <Button
                          size="xs"
                          className="flex-1"
                          disabled={loading}
                          onClick={() => handleInstantDemo(acc.role)}
                        >
                          <Zap className="h-3 w-3" />
                          Instant Login
                        </Button>
                        <Button
                          size="xs"
                          variant="secondary"
                          disabled={loading}
                          onClick={() => handlePrefill(acc)}
                        >
                          Pre-fill
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
