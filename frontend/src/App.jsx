import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { SlotProvider } from './context/SlotContext';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { AppShell } from './components/layout/AppShell';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { RoleRoute } from './routes/RoleRoute';
import { ROLES } from './utils/constants';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { RoomsPage } from './pages/RoomsPage';
import { BookingsPage } from './pages/BookingsPage';
import { ReportIssuePage } from './pages/ReportIssuePage';
import { MaintenancePage } from './pages/MaintenancePage';
import { AdminRoomsPage } from './pages/AdminRoomsPage';
import { AdminAnalyticsPage } from './pages/AdminAnalyticsPage';
import { AdminStaffPage } from './pages/AdminStaffPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ToastProvider>
          <AuthProvider>
            <SlotProvider>
              <Routes>
                <Route path="/login" element={<LoginPage />} />

                <Route element={<ProtectedRoute />}>
                  <Route element={<AppShell />}>
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />

                    <Route
                      element={
                        <RoleRoute
                          allowedRoles={[ROLES.STUDENT, ROLES.FACULTY, ROLES.STAFF, ROLES.ADMIN]}
                        />
                      }
                    >
                      <Route path="/dashboard" element={<DashboardPage />} />
                      <Route path="/maintenance" element={<MaintenancePage />} />
                    </Route>

                    <Route
                      element={
                        <RoleRoute allowedRoles={[ROLES.STUDENT, ROLES.FACULTY, ROLES.ADMIN]} />
                      }
                    >
                      <Route path="/rooms" element={<RoomsPage />} />
                      <Route path="/bookings" element={<BookingsPage />} />
                      <Route path="/maintenance/report" element={<ReportIssuePage />} />
                    </Route>

                    <Route element={<RoleRoute allowedRoles={[ROLES.ADMIN]} />}>
                      <Route path="/admin/rooms" element={<AdminRoomsPage />} />
                      <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
                      <Route path="/admin/staff" element={<AdminStaffPage />} />
                    </Route>

                    <Route path="*" element={<NotFoundPage />} />
                  </Route>
                </Route>
              </Routes>
            </SlotProvider>
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
