import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { House, UserRound, CalendarCheck, CalendarDays, Info, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import Logo from './Logo.jsx';
import HelpButton from '../guide/HelpButton.jsx';
import GuideTooltip from '../guide/GuideTooltip.jsx';

const NAV = [
  { to: '/inicio', label: 'Inicio', icon: House },
  { to: '/perfil', label: 'Mi Perfil', icon: UserRound },
  { to: '/citas', label: 'Mis Citas', icon: CalendarCheck },
  { to: '/agenda-medico', label: 'Agenda Médica', icon: CalendarDays },
  { to: '/informacion', label: 'Información', icon: Info },
];

export default function AppLayout() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Logo size="sm" />
        <div className="sidebar__meta">
          <span className="sidebar__label">Mi cuenta</span>
          <strong>{auth?.username}</strong>
        </div>
        <nav className="sidebar__nav">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className="sidebar__link">
              <Icon size={19} strokeWidth={2} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button type="button" className="sidebar__logout" onClick={handleLogout}>
          <LogOut size={19} strokeWidth={2.4} aria-hidden="true" />
          <span>Cerrar Sesión</span>
        </button>
      </aside>

      <div className="app-content">
        <header className="topbar">
          <span className="topbar__brand">
            <Logo size="xs" />
          </span>
          <HelpButton />
          {/* Solo visible en mobile (breakpoint 768px): en desktop cerrar
              sesión ya está en el sidebar. */}
          <button type="button" className="topbar__logout" onClick={handleLogout} aria-label="Cerrar sesión">
            <LogOut size={18} strokeWidth={2.4} aria-hidden="true" />
            <span>Salir</span>
          </button>
        </header>
        <main className="app-main">
          <Outlet />
        </main>
      </div>

      <GuideTooltip />
    </div>
  );
}
