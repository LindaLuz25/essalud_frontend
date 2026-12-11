import { useEffect, useState } from 'react';
import { usePageGuide } from '../hooks/usePageGuide.js';
import { obtenerPerfil, actualizarContacto } from '../api/pacientes.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import TextInput from '../components/ui/TextInput.jsx';
import Button from '../components/ui/Button.jsx';
import CorreoHint from '../components/ui/CorreoHint.jsx';
import { Mail, Smartphone, CheckCircle2 } from 'lucide-react';
import { formatearFechaLarga } from '../utils/formato.js';

const NOMBRE_DOCUMENTO = { DNI: 'D.N.I.', CE: 'C.E.' };

const PASOS_GUIA = [
  {
    targetId: 'perfil-datos',
    title: 'Mis datos',
    text: 'Estos son tus datos de identidad. Se muestran solo para consulta; si necesitas modificarlos, acércate al área de Admisión de EsSalud.',
  },
  {
    targetId: 'perfil-contacto',
    title: 'Actualiza tus datos de contacto',
    text: 'Aquí puedes corregir tu correo y celular. Mantén un correo válido: ahí llegan las notificaciones de tus citas. Cada vez que guardes un cambio te enviaremos una confirmación, y si cambias de correo también avisaremos a tu correo anterior.',
  },
];

// Extensión "Mi Perfil" (fuera de las HU/RN/RF originales, aprobada
// explícitamente por el usuario el 2026-07-19): solo permite editar
// correo y teléfono. Los datos de identidad (nombres, documento, fecha
// de nacimiento) se muestran de solo lectura porque en un
// caso real dependen del padrón institucional de EsSalud, no de lo que
// el propio asegurado autoedite.
export default function MiPerfil() {
  const [perfil, setPerfil] = useState(null);
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  usePageGuide('miPerfil', PASOS_GUIA, { ready: !cargando });

  useEffect(() => {
    obtenerPerfil()
      .then((data) => {
        setPerfil(data);
        setCorreo(data.correo || '');
        setTelefono(data.telefono || '');
      })
      .catch((err) => setError(err.mensaje))
      .finally(() => setCargando(false));
  }, []);

  const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
  const celularValido = !telefono || /^9[0-9]{8}$/.test(telefono);
  // Solo se habilita "Guardar" si de verdad cambió algo.
  const huboCambios =
    !!perfil &&
    (correo.trim().toLowerCase() !== (perfil.correo || '').toLowerCase() || telefono !== (perfil.telefono || ''));

  async function handleSubmit(e) {
    e.preventDefault();
    if (!correoValido || !celularValido || !huboCambios) return;
    const cambioCorreo = correo.trim().toLowerCase() !== (perfil.correo || '').toLowerCase();
    setGuardando(true);
    setError('');
    setExito('');
    try {
      const actualizado = await actualizarContacto(correo, telefono);
      setPerfil(actualizado);
      setExito(
        cambioCorreo
          ? 'Tus datos se actualizaron correctamente. Enviamos un aviso a tu correo anterior y una confirmación a tu nuevo correo.'
          : 'Tus datos se actualizaron correctamente. Te enviamos una confirmación a tu correo.'
      );
    } catch (err) {
      setError(err.mensaje);
    } finally {
      setGuardando(false);
    }
  }

  if (cargando) {
    return (
      <div>
        <PageHeader title="Mi Perfil" />
        <div className="card muted">Cargando...</div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Mi Perfil" />

      {error && <div className="alert alert--error">{error}</div>}

      {perfil && (
        <div className="card">
          <h3 id="perfil-datos" className="card__title">Mis datos</h3>
          <div className="modal__row">
            <span>{NOMBRE_DOCUMENTO[perfil.tipoDocumento] || 'Documento'}</span>
            <span>{perfil.numeroDocumento}</span>
          </div>
          <div className="modal__row">
            <span>Nombres</span>
            <span>{perfil.nombres}</span>
          </div>
          <div className="modal__row">
            <span>Apellidos</span>
            <span>
              {perfil.apellidoPaterno} {perfil.apellidoMaterno}
            </span>
          </div>
          <div className="modal__row">
            <span>Fecha de nacimiento</span>
            <span>{formatearFechaLarga(perfil.fechaNacimiento)}</span>
          </div>
          <p className="hint mt-16">
            Estos datos dependen del padrón de EsSalud y no se pueden editar desde aquí. Si necesitas
            modificarlos, acércate al área de Admisión de EsSalud.
          </p>
        </div>
      )}

      <div className="card">
        <h3 id="perfil-contacto" className="card__title">Datos de contacto</h3>
        <form onSubmit={handleSubmit}>
          <label className="field-label">Correo electrónico</label>
          <div className="field-with-hint">
            <TextInput
              icon={Mail}
              type="email"
              placeholder="Correo (para tus notificaciones de citas)"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              error={correo && !correoValido ? 'Ingresa un correo válido.' : ''}
              required
            />
            <CorreoHint />
          </div>
          <label className="field-label">Celular</label>
          <TextInput
            icon={Smartphone}
            placeholder="Celular"
            inputMode="numeric"
            maxLength={9}
            value={telefono}
            onChange={(e) => setTelefono(e.target.value.replace(/\D/g, ''))}
            error={!celularValido ? 'El celular debe tener 9 dígitos y empezar con 9.' : ''}
          />

          {exito && (
            <div className="alert alert--success">
              <CheckCircle2 size={18} aria-hidden="true" /> {exito}
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            className="btn-block mt-16"
            disabled={!correoValido || !celularValido || !huboCambios || guardando}
          >
            {guardando ? 'Guardando...' : 'Guardar cambios'}
          </Button>
        </form>
      </div>
    </div>
  );
}
