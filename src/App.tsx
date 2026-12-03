import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { doc, onSnapshot } from 'firebase/firestore';
import { AppShell } from './components/Layout/AppShell';
import { AuthProvider, useAuth } from './context/AuthContext';
import { GymProvider } from './context/GymContext';
import { ThemeProvider } from './context/ThemeContext';
import { db, isFirebaseConfigured } from './lib/firebase';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { CustomersPage } from './pages/CustomersPage';
import { DashboardPage } from './pages/DashboardPage';
import { GymsPage } from './pages/GymsPage';
import { InventoryPage } from './pages/InventoryPage';
import { LoginPage } from './pages/LoginPage';
import { MaintenancePage } from './pages/MaintenancePage';
import { ServiceDownPage } from './pages/ServiceDownPage';
import { TrainersPage } from './pages/TrainersPage';
import { VisitLogsPage } from './pages/VisitLogsPage';
import { canAccessRoute } from './utils/gymLogic';

const ProtectedRoute: React.FC<{ path: string; children: React.ReactNode }> = ({
  path,
  children,
}) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!canAccessRoute(user.role, path)) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  const { user, loading } = useAuth();
  const [siteDown, setSiteDown] = useState(
    import.meta.env.VITE_SITE_SUSPENDED === 'true'
  );
  const [downMessage, setDownMessage] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (import.meta.env.VITE_SITE_SUSPENDED === 'true') {
      setSiteDown(true);
      return;
    }
    if (!isFirebaseConfigured || !db) return;
    return onSnapshot(
      doc(db, 'settings', 'site'),
      (snap) => {
        const data = snap.data() as { status?: string; message?: string } | undefined;
        setSiteDown(data?.status === 'suspended');
        setDownMessage(data?.message);
      },
      () => {
        // Ignore permission errors if settings/site doesn't exist
      }
    );
  }, []);

  if (siteDown) {
    return <ServiceDownPage message={downMessage} />;
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <div className="muted">Loading APEX GYM OS...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route
          path="/gyms"
          element={
            <ProtectedRoute path="/gyms">
              <GymsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/trainers"
          element={
            <ProtectedRoute path="/trainers">
              <TrainersPage />
            </ProtectedRoute>
          }
        />
        <Route path="/customers" element={<CustomersPage />} />
        <Route path="/visits" element={<VisitLogsPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/inventory" element={<InventoryPage />} />
        <Route path="/maintenance" element={<MaintenancePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <GymProvider>
            <AppRoutes />
          </GymProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
