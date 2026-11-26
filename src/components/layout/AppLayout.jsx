import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Logo from './Logo.jsx';
import HelpButton from '../guide/HelpButton.jsx';
import GuideTooltip from '../guide/GuideTooltip.jsx';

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
          <span className="sidebar__label">Mi cuenta:</span>
          <strong>{auth?.username}</strong>
        </div>
        <nav className="sidebar__nav">
          <NavLink to="/inicio" className="sidebar__link">
            <span>⌂</span> Inicio
          </NavLink>
          <NavLink to="/perfil" className="sidebar__link">
            <span>👤</span> Mi Perfil
          </NavLink>
          <NavLink to="/citas" className="sidebar__link">
            <span>📅</span> Mis Citas
          </NavLink>
          <NavLink to="/agenda-medico" className="sidebar__link">
            <span>🗓</span> Agenda de Médico
          </NavLink>
          <NavLink to="/informacion" className="sidebar__link">
            <span>ℹ</span> Información
          </NavLink>
        </nav>
        <button type="button" className="sidebar__logout" onClick={handleLogout}>
          ⏻ Cerrar Sesión
        </button>
      </aside>

      <div className="app-content">
        <header className="topbar">
          <Logo size="xs" />
          {/* Solo visible en mobile (ver index.css, breakpoint 768px): en
              desktop cerrar sesión ya está en el sidebar. */}
          <button type="button" className="topbar__logout" onClick={handleLogout} aria-label="Cerrar sesión">
            ⏻
          </button>
          <HelpButton />
        </header>
        <main className="app-main">
          <Outlet />
        </main>
      </div>

      <GuideTooltip />
    </div>
  );
}
