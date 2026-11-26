import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { usePageGuide } from '../hooks/usePageGuide.js';
import TextInput from '../components/ui/TextInput.jsx';
import Button from '../components/ui/Button.jsx';

const PASOS_GUIA = [
  {
    targetId: 'registro-dni',
    title: 'Documento de Identidad',
    text: 'Ingresa tu Número de Documento (DNI) y tu Fecha de Nacimiento. Deben coincidir exactamente con tu documento físico.',
  },
  {
    targetId: 'registro-submit',
    title: '¡Todo Listo!',
    text: 'Una vez completados todos los campos de esta sección, presiona el botón Registrarme para enviar tu solicitud.',
  },
];

const TIPOS_SEGURO = ['REGULAR', 'POTESTATIVO', 'AGRARIO', 'INDEPENDIENTE', 'SIS', 'PUBLICO', 'PRIVADO'];

const FORM_INICIAL = {
  dni: '',
  nombres: '',
  apellidoPaterno: '',
  apellidoMaterno: '',
  fechaNacimiento: '',
  tipoSeguro: 'REGULAR',
  correo: '',
  telefono: '',
  password: '',
  confirmarPassword: '',
};

export default function Registro() {
  usePageGuide('registro', PASOS_GUIA);
  const { registrarPaciente } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(FORM_INICIAL);
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [aceptaDatos, setAceptaDatos] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  function actualizar(campo) {
    return (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));
  }

  const dniValido = /^[0-9]{8}$/.test(form.dni);
  const passwordValida = form.password.length >= 6;
  const passwordsCoinciden = form.password === form.confirmarPassword && form.confirmarPassword !== '';
  const formularioListo =
    dniValido &&
    form.nombres &&
    form.apellidoPaterno &&
    form.apellidoMaterno &&
    form.fechaNacimiento &&
    passwordValida &&
    passwordsCoinciden &&
    aceptaTerminos &&
    aceptaDatos;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formularioListo) return;
    setError('');
    setCargando(true);
    try {
      const { confirmarPassword, ...payload } = form;
      await registrarPaciente(payload);
      navigate('/inicio');
    } catch (err) {
      setError(err.mensaje || 'No se pudo completar el registro.');
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="auth-card">
      <h1>Crear cuenta</h1>
      <form onSubmit={handleSubmit}>
        <TextInput
          id="registro-dni"
          icon="🪪"
          placeholder="Número de Documento (DNI)"
          value={form.dni}
          onChange={actualizar('dni')}
          maxLength={8}
          error={form.dni && !dniValido ? 'El DNI debe tener 8 dígitos.' : ''}
          required
        />
        <TextInput icon="👤" placeholder="Nombres" value={form.nombres} onChange={actualizar('nombres')} required />
        <TextInput
          icon="👤"
          placeholder="Apellido Paterno"
          value={form.apellidoPaterno}
          onChange={actualizar('apellidoPaterno')}
          required
        />
        <TextInput
          icon="👤"
          placeholder="Apellido Materno"
          value={form.apellidoMaterno}
          onChange={actualizar('apellidoMaterno')}
          required
        />
        <label className="field-label">Fecha de Nacimiento</label>
        <TextInput
          icon="📅"
          type="date"
          value={form.fechaNacimiento}
          onChange={actualizar('fechaNacimiento')}
          required
        />
        <label className="field-label">Tipo de Seguro</label>
        <div className="input-group">
          <select className="input-group__field" value={form.tipoSeguro} onChange={actualizar('tipoSeguro')}>
            {TIPOS_SEGURO.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <TextInput
          icon="✉"
          type="email"
          placeholder="Correo (para tus notificaciones de citas)"
          value={form.correo}
          onChange={actualizar('correo')}
        />
        <TextInput icon="📱" placeholder="Celular" value={form.telefono} onChange={actualizar('telefono')} />
        <TextInput
          icon="🔒"
          type="password"
          placeholder="Contraseña (mínimo 6 caracteres)"
          value={form.password}
          onChange={actualizar('password')}
          error={form.password && !passwordValida ? 'Mínimo 6 caracteres.' : ''}
          required
        />
        <TextInput
          icon="🔒"
          type="password"
          placeholder="Confirmar Contraseña"
          value={form.confirmarPassword}
          onChange={actualizar('confirmarPassword')}
          error={form.confirmarPassword && !passwordsCoinciden ? 'Las contraseñas no coinciden.' : ''}
          required
        />

        <label className="auth-card__checkbox">
          <input type="checkbox" checked={aceptaTerminos} onChange={(e) => setAceptaTerminos(e.target.checked)} />
          Acepto los Términos y Condiciones de Uso
        </label>
        <label className="auth-card__checkbox">
          <input type="checkbox" checked={aceptaDatos} onChange={(e) => setAceptaDatos(e.target.checked)} />
          Autorizo el Tratamiento de Datos Personales
        </label>

        {error && <div className="auth-card__error">{error}</div>}

        <Button id="registro-submit" type="submit" variant="primary" className="btn-block" disabled={!formularioListo || cargando}>
          {cargando ? 'Registrando...' : 'Registrarme'}
        </Button>
      </form>

      <p className="auth-card__footnote">¿Ya tienes una cuenta?</p>
      <Link to="/login">
        <Button type="button" variant="dark" className="btn-block">
          Inicia tu Sesión
        </Button>
      </Link>
    </div>
  );
}
