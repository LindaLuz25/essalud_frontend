import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IdCard, Hash, UserRound, CalendarDays, Mail, Smartphone, Lock, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { usePageGuide } from '../hooks/usePageGuide.js';
import TextInput from '../components/ui/TextInput.jsx';
import SelectInput from '../components/ui/SelectInput.jsx';
import Button from '../components/ui/Button.jsx';
import CorreoHint from '../components/ui/CorreoHint.jsx';

const PASOS_GUIA = [
  {
    targetId: 'registro-tipo',
    title: 'Tipo de documento',
    text: 'Elige D.N.I. si eres peruano(a), o C.E. (Carné de Extranjería) si eres extranjero(a) residente en el Perú.',
  },
  {
    targetId: 'registro-numero',
    title: 'Número de documento y carácter verificador',
    text: 'Si elegiste D.N.I., escribe los 8 dígitos de tu documento. En el recuadro "Verificador" va el carácter verificador: es el dígito (o letra) que aparece en la parte superior derecha de tu DNI, justo después de los 8 números (por ejemplo, en 12345678 - 5 el verificador es 5). Si elegiste C.E., escribe su número de 9 a 12 dígitos; no necesita verificador.',
  },
  {
    targetId: 'registro-nombres',
    title: 'Nombres y apellidos',
    text: 'Escríbelos tal como aparecen en tu documento de identidad.',
  },
  {
    targetId: 'registro-fecha-grupo',
    title: 'Fecha de nacimiento',
    text: 'Selecciona en el calendario tu fecha de nacimiento, la misma que figura en tu documento.',
  },
  {
    targetId: 'registro-correo',
    title: 'Correo electrónico',
    text: 'Usa un correo válido y al que tengas acceso: ahí te enviaremos el detalle de cada cita que agendes, los avisos si una cita se cancela o se reprograma, y la confirmación cada vez que actualices tus datos. Revisa que esté bien escrito.',
  },
  {
    targetId: 'registro-celular',
    title: 'Celular',
    text: 'Ingresa tu número de celular de 9 dígitos (empieza con 9).',
  },
  {
    targetId: 'registro-password',
    title: 'Contraseña',
    text: 'Crea una contraseña de al menos 6 caracteres y repítela en "Confirmar Contraseña". Para ingresar a la plataforma usarás tu número de documento y esta contraseña.',
  },
  {
    targetId: 'registro-terminos',
    title: 'Términos y datos personales',
    text: 'Lee y marca ambas casillas; son necesarias para crear tu cuenta.',
  },
  {
    targetId: 'registro-submit',
    title: '¡Todo listo!',
    text: 'Cuando completes todos los campos, presiona "Registrarme" para crear tu cuenta.',
  },
];

const TIPOS_DOCUMENTO = [
  { value: 'DNI', label: 'D.N.I.' },
  { value: 'CE', label: 'C.E. (Carné de Extranjería)' },
];

const FORM_INICIAL = {
  tipoDocumento: 'DNI',
  numeroDocumento: '',
  digitoVerificador: '',
  nombres: '',
  apellidoPaterno: '',
  apellidoMaterno: '',
  fechaNacimiento: '',
  correo: '',
  telefono: '',
  password: '',
  confirmarPassword: '',
};

const soloDigitos = (v) => v.replace(/\D/g, '');

export default function Registro() {
  usePageGuide('registro', PASOS_GUIA);
  const { registrarPaciente } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(FORM_INICIAL);
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [aceptaDatos, setAceptaDatos] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const esDni = form.tipoDocumento === 'DNI';
  const largoDocumento = esDni ? 8 : 12;

  function actualizar(campo, transformar = (v) => v) {
    return (e) => setForm((f) => ({ ...f, [campo]: transformar(e.target.value) }));
  }

  function cambiarTipoDocumento(e) {
    setForm((f) => ({ ...f, tipoDocumento: e.target.value, numeroDocumento: '', digitoVerificador: '' }));
  }

  const documentoValido = esDni ? /^[0-9]{8}$/.test(form.numeroDocumento) : /^[0-9]{9,12}$/.test(form.numeroDocumento);
  const verificadorValido = !esDni || /^[0-9A-Za-z]$/.test(form.digitoVerificador);
  const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo);
  const celularValido = !form.telefono || /^9[0-9]{8}$/.test(form.telefono);
  const passwordValida = form.password.length >= 6;
  const passwordsCoinciden = form.password === form.confirmarPassword && form.confirmarPassword !== '';

  const formularioListo =
    documentoValido &&
    verificadorValido &&
    form.nombres.trim() &&
    form.apellidoPaterno.trim() &&
    form.apellidoMaterno.trim() &&
    form.fechaNacimiento &&
    correoValido &&
    celularValido &&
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
      // eslint-disable-next-line no-unused-vars
      const { confirmarPassword, ...payload } = form;
      if (!esDni) payload.digitoVerificador = '';
      await registrarPaciente(payload);
      navigate('/inicio');
    } catch (err) {
      setError(err.mensaje || 'No se pudo completar el registro.');
    } finally {
      setCargando(false);
    }
  }

  const hoy = new Date().toISOString().slice(0, 10);

  return (
    <div className="auth-card">
      <h1>Crear cuenta</h1>
      <form onSubmit={handleSubmit} noValidate>
        <div>
          <div id="registro-tipo">
            <label className="field-label" htmlFor="registro-tipo-doc">
              Tipo de documento
            </label>
            <SelectInput
              id="registro-tipo-doc"
              icon={FileText}
              value={form.tipoDocumento}
              onChange={cambiarTipoDocumento}
              options={TIPOS_DOCUMENTO}
            />
          </div>

          <div id="registro-numero" className={esDni ? 'field-row field-row--doc' : ''}>
            <TextInput
              icon={IdCard}
              placeholder={esDni ? 'Número de Documento' : 'Número de C.E.'}
              inputMode="numeric"
              value={form.numeroDocumento}
              onChange={actualizar('numeroDocumento', soloDigitos)}
              maxLength={largoDocumento}
              error={
                form.numeroDocumento && !documentoValido
                  ? esDni
                    ? 'El DNI debe tener 8 dígitos.'
                    : 'El C.E. debe tener entre 9 y 12 dígitos.'
                  : ''
              }
              aria-label="Número de documento"
              required
            />
            {esDni && (
              <TextInput
                icon={Hash}
                placeholder="Verificador"
                value={form.digitoVerificador}
                onChange={actualizar('digitoVerificador', (v) => v.replace(/[^0-9A-Za-z]/g, '').toUpperCase())}
                maxLength={1}
                title="Carácter verificador: el dígito que aparece después del número de tu DNI"
                aria-label="Carácter verificador"
                required
              />
            )}
          </div>
        </div>

        <div id="registro-nombres">
          <TextInput
            icon={UserRound}
            placeholder="Nombres"
            value={form.nombres}
            onChange={actualizar('nombres')}
            required
          />
          <div className="field-row">
            <TextInput
              icon={UserRound}
              placeholder="Apellido Paterno"
              value={form.apellidoPaterno}
              onChange={actualizar('apellidoPaterno')}
              required
            />
            <TextInput
              icon={UserRound}
              placeholder="Apellido Materno"
              value={form.apellidoMaterno}
              onChange={actualizar('apellidoMaterno')}
              required
            />
          </div>
        </div>

        <div id="registro-fecha-grupo">
          <label className="field-label" htmlFor="registro-fecha">
            Fecha de Nacimiento
          </label>
          <TextInput
            id="registro-fecha"
            icon={CalendarDays}
            type="date"
            max={hoy}
            value={form.fechaNacimiento}
            onChange={actualizar('fechaNacimiento')}
            required
          />
        </div>

        <div id="registro-correo" className="field-with-hint">
          <TextInput
            icon={Mail}
            type="email"
            placeholder="Correo (para tus notificaciones de citas)"
            value={form.correo}
            onChange={actualizar('correo')}
            error={form.correo && !correoValido ? 'Ingresa un correo válido.' : ''}
            required
          />
          <CorreoHint />
        </div>
        <div id="registro-celular">
          <TextInput
            icon={Smartphone}
            placeholder="Celular"
            inputMode="numeric"
            maxLength={9}
            value={form.telefono}
            onChange={actualizar('telefono', soloDigitos)}
            error={!celularValido ? 'El celular debe tener 9 dígitos y empezar con 9.' : ''}
          />
        </div>
        <div id="registro-password">
          <TextInput
            icon={Lock}
            type="password"
            placeholder="Contraseña (mínimo 6 caracteres)"
            value={form.password}
            onChange={actualizar('password')}
            error={form.password && !passwordValida ? 'Mínimo 6 caracteres.' : ''}
            autoComplete="new-password"
            required
          />
          <TextInput
            icon={Lock}
            type="password"
            placeholder="Confirmar Contraseña"
            value={form.confirmarPassword}
            onChange={actualizar('confirmarPassword')}
            error={form.confirmarPassword && !passwordsCoinciden ? 'Las contraseñas no coinciden.' : ''}
            autoComplete="new-password"
            required
          />
        </div>

        <div id="registro-terminos">
          <label className="auth-card__checkbox">
            <input type="checkbox" checked={aceptaTerminos} onChange={(e) => setAceptaTerminos(e.target.checked)} />
            Acepto los Términos y Condiciones de Uso
          </label>
          <label className="auth-card__checkbox">
            <input type="checkbox" checked={aceptaDatos} onChange={(e) => setAceptaDatos(e.target.checked)} />
            Autorizo el Tratamiento de Datos Personales
          </label>
        </div>

        {error && <div className="alert alert--error">{error}</div>}

        <Button
          id="registro-submit"
          type="submit"
          variant="primary"
          className="btn-block"
          disabled={!formularioListo || cargando}
        >
          {cargando ? 'Registrando...' : 'Registrarme'}
        </Button>
      </form>

      <p className="auth-card__footnote">¿Ya tienes una cuenta?</p>
      <Link to="/login" className="btn btn-dark btn-block">
        Inicia tu Sesión
      </Link>
    </div>
  );
}
