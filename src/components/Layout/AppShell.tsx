import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Building2,
  ClipboardCheck,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Moon,
  Package,
  PieChart,
  Sparkles,
  Sun,
  Users,
  UserCheck,
} from 'lucide-react';
import { ApexLogo } from '../Brand/ApexLogo';
import { useAuth } from '../../context/AuthContext';
import { useGyms } from '../../context/GymContext';
import { useThemeMode } from '../../context/ThemeContext';
import { canAccessRoute } from '../../utils/gymLogic';

const THEME_BY_PATH: Record<string, string> = {
  '/': 'dashboard',
  '/gyms': 'gyms',
  '/trainers': 'trainers',
  '/customers': 'customers',
  '/inventory': 'inventory',
  '/maintenance': 'maintenance',
};

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/gyms', label: 'Gym Branches', icon: Building2 },
  { path: '/trainers', label: 'Trainers & Accounts', icon: UserCheck },
  { path: '/customers', label: 'Customers & Check-Ins', icon: Users },
  { path: '/visits', label: 'Visit & Trainer Sheet', icon: FileSpreadsheet },
  { path: '/analytics', label: 'History & Charts', icon: PieChart },
  { path: '/inventory', label: 'Inventory & Supplies', icon: Package },
  { path: '/maintenance', label: 'Cleaning & Maintenance', icon: ClipboardCheck },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, signOut, isDemoMode } = useAuth();
  const { gyms, selectedGymId, setSelectedGymId } = useGyms();
  const { mode, toggleMode } = useThemeMode();
  const location = useLocation();
  const theme = THEME_BY_PATH[location.pathname] ?? 'dashboard';

  if (!user) return <>{children}</>;

  const visibleLinks = NAV_ITEMS.filter((item) =>
    canAccessRoute(user.role, item.path)
  );

  return (
    <div className="app-shell" data-theme={theme} data-mode={mode}>
      <aside className="sidebar">
        <div className="brand-lockup">
          <ApexLogo size={36} />
          <div>
            <div style={{ fontWeight: 800, fontSize: 15 }}>APEX GYM OS</div>
            <div className="muted" style={{ fontSize: 11 }}>
              {isDemoMode ? 'Local Demo Mode' : 'Firebase Live'}
            </div>
          </div>
        </div>

        <nav className="nav-list">
          {visibleLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'nav-link--active' : ''}`
                }
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="card" style={{ padding: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={15} />
            <span style={{ fontWeight: 700, fontSize: 13 }}>{user.name}</span>
          </div>
          <div className="muted" style={{ marginTop: 4, textTransform: 'uppercase', fontSize: 11 }}>
            Role: {user.role}
          </div>
          <button
            className="btn btn-ghost"
            style={{ width: '100%', marginTop: 12, padding: '8px 12px', fontSize: 13 }}
            onClick={() => void signOut()}
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="muted" style={{ fontWeight: 600 }}>Active Branch:</span>
            <select
              className="select"
              style={{ width: 'auto', minWidth: 210, padding: '7px 12px' }}
              value={selectedGymId}
              onChange={(e) => setSelectedGymId(e.target.value)}
            >
              <option value="all">All Gym Branches ({gyms.length})</option>
              {gyms.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ padding: '7px 14px', fontSize: 13 }}
              onClick={toggleMode}
              aria-label="Toggle dark mode"
            >
              {mode === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              {mode === 'dark' ? 'Light' : 'Dark'}
            </button>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
};
