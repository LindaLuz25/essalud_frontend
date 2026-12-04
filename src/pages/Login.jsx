import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { usePageGuide } from '../hooks/usePageGuide.js';
import TextInput from '../components/ui/TextInput.jsx';
import Button from '../components/ui/Button.jsx';
import { UserRound, Lock, Eye, EyeOff, Phone } from 'lucide-react';

const PASOS_GUIA = [
  {
    targetId: 'login-usuario',
    title: 'Iniciar Sesión',
    text: 'Si ya tienes una cuenta, introduce tu número de documento y contraseña, y presiona el botón "Ingresar".',
  },
  {
    targetId: 'login-olvide',
    title: 'Recuperar Clave',
    text: '¿Olvidaste tu contraseña? Presiona aquí y sigue los pasos para recuperarla.',
  },
  {
    targetId: 'login-crear-cuenta',
    title: 'Crear Cuenta',
    text: 'Si es tu primera vez, presiona aquí para registrarte de forma rápida y segura.',
  },
];

export default function Login() {
  usePageGuide('login', PASOS_GUIA);
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState(localStorage.getItem('miconsulta_recordado') || '');
  const [password, setPassword] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [recordar, setRecordar] = useState(!!localStorage.getItem('miconsulta_recordado'));
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      await login(username.trim(), password);
      if (recordar) {
        localStorage.setItem('miconsulta_recordado', username.trim());
      } else {
        localStorage.removeItem('miconsulta_recordado');
      }
      navigate('/inicio');
    } catch (err) {
      setError(err.mensaje || 'No se pudo iniciar sesión. Verifica tus datos.');
    } finally {
      setCargando(false);
    }
  }

  return (
    <>
      <div className="auth-card">
        <h1>Bienvenido(a)</h1>
        <form onSubmit={handleSubmit}>
          <TextInput
            id="login-usuario"
            icon={UserRound}
            placeholder="Número de Documento (DNI o C.E.)"
            inputMode="numeric"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <div className="password-field">
            <TextInput
              icon={Lock}
              type={verPassword ? 'text' : 'password'}
              placeholder="Contraseña"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="password-field__toggle"
              onClick={() => setVerPassword((v) => !v)}
              aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              {verPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <label className="auth-card__checkbox">
            <input type="checkbox" checked={recordar} onChange={(e) => setRecordar(e.target.checked)} />
            Recordar Cuenta
          </label>

          {error && <div className="alert alert--error">{error}</div>}

          <Button type="submit" variant="primary" className="btn-block" disabled={cargando}>
            {cargando ? 'Ingresando...' : 'Ingresar'}
          </Button>
        </form>

        <button
          type="button"
          id="login-olvide"
          className="auth-card__link"
          onClick={() => alert('La recuperación de contraseña todavía no está disponible en este prototipo.')}
        >
          ¿Olvidaste tu contraseña?
        </button>

        <p className="auth-card__footnote">¿Aún no tienes una cuenta EsSalud Mi Consulta?</p>
        <Link id="login-crear-cuenta" to="/registro" className="btn btn-dark btn-block">
          Crear cuenta
        </Link>
      </div>

      <div className="auth-footer-banner">
        <Phone size={15} aria-hidden="true" />
        <span>
          Consultas al <strong>3500900</strong> Opción 2 para Lima y Callao. Provincias a EsSalud en Línea de la Red de
          su región.
        </span>
      </div>
    </>
  );
}
