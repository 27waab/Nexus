import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Settings, LogOut, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/format';
import { ThemeToggle } from '../components/ThemeToggle';
import './AppLayout.css';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/employees', label: 'Employees', icon: Users },
  { to: '/settings', label: 'Settings', icon: Settings },
];

function pageTitle(pathname: string): { title: string; subtitle: string } {
  if (pathname.startsWith('/employees/')) return { title: 'Employee details', subtitle: 'Review and manage employee information.' };
  if (pathname.startsWith('/employees')) return { title: 'Employees', subtitle: 'Manage your team records and information.' };
  if (pathname.startsWith('/settings')) return { title: 'Settings', subtitle: 'Manage your account and workspace preferences.' };
  return { title: 'Dashboard', subtitle: 'An overview of your workspace.' };
}

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  const title = pageTitle(location.pathname);

  const sidebarContent = (
    <>
      <div className="sidebar-top">
        <div className="brand" aria-label="Nexus">
          <div className="brand-mark" aria-hidden="true">
            <span className="brand-mark-dot" />
          </div>
          <span className="brand-name">Nexus</span>
        </div>
      </div>

      <div className="sidebar-section-label">Workspace</div>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} className="nav-icon" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-spacer" />

      <div className="sidebar-user">
        <div className="sidebar-user-avatar" aria-hidden="true">
          {getInitials(user?.name || 'User')}
        </div>
        <div className="sidebar-user-info">
          <p className="sidebar-user-name" title={user?.name || ''}>{user?.name || 'User'}</p>
          <p className="sidebar-user-email" title={user?.email || ''}>{user?.email || ''}</p>
        </div>
      </div>

      <div className="sidebar-footer">
        <button className="nav-item nav-item-button" onClick={handleLogout} disabled={loggingOut}>
          <LogOut size={18} className="nav-icon" aria-hidden="true" />
          <span>{loggingOut ? 'Signing out...' : 'Sign out'}</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="app-shell">
      <aside className="sidebar desktop-sidebar">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="mobile-sidebar-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setMobileOpen(false); }}>
          <aside className="sidebar mobile-sidebar" aria-label="Mobile navigation">
            <div className="mobile-sidebar-header">
              <span className="mobile-sidebar-title">Menu</span>
              <button className="icon-btn" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                <X size={18} />
              </button>
            </div>
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-btn mobile-menu-btn" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <Menu size={20} />
            </button>
            <div className="topbar-context">
              <p className="topbar-title">{title.title}</p>
              <p className="topbar-subtitle">{title.subtitle}</p>
            </div>
          </div>
          <div className="topbar-right">
            <ThemeToggle />
            <div className="topbar-user-chip" title={user?.email || ''}>
              <span className="topbar-avatar" aria-hidden="true">{getInitials(user?.name || 'U')}</span>
              <span className="topbar-user-name">{user?.name || 'User'}</span>
            </div>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
