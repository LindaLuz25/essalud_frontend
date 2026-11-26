import { Outlet } from 'react-router-dom';
import Logo from './Logo.jsx';
import HelpButton from '../guide/HelpButton.jsx';
import GuideTooltip from '../guide/GuideTooltip.jsx';

// Fondo celeste con puntitos decorativos + tarjeta blanca centrada,
// igual que las pantallas de Login / Crear cuenta de la web real.
export default function AuthLayout() {
  return (
    <div className="auth-page">
      <div className="auth-page__topbar">
        <Logo size="xs" />
        <HelpButton />
      </div>
      <div className="auth-page__decor auth-page__decor--tl" aria-hidden="true" />
      <div className="auth-page__decor auth-page__decor--bl" aria-hidden="true" />
      <div className="auth-page__decor auth-page__decor--br" aria-hidden="true" />
      <div className="auth-page__center">
        <Logo size="lg" />
        <Outlet />
      </div>
      <GuideTooltip />
    </div>
  );
}
