import { useEffect, useState } from 'react';
import { usePageGuide } from '../hooks/usePageGuide.js';
import { obtenerPerfil, actualizarContacto } from '../api/pacientes.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import TextInput from '../components/ui/TextInput.jsx';
import Button from '../components/ui/Button.jsx';

const PASOS_GUIA = [
  {
    targetId: 'perfil-contacto',
    title: 'Actualiza tus Datos de Contacto',
    text: 'Aquí puedes corregir tu correo y celular. Es importante que estén bien, porque a tu correo llegan las notificaciones de tus citas.',
  },
];

// Extensión "Mi Perfil" (fuera de las HU/RN/RF originales, aprobada
// explícitamente por el usuario el 2026-07-19): solo permite editar
// correo y teléfono. Los datos de identidad (nombres, DNI, fecha de
// nacimiento, tipo de seguro) se muestran de solo lectura porque en un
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

  async function handleSubmit(e) {
    e.preventDefault();
    if (!correoValido) return;
    setGuardando(true);
    setError('');
    setExito('');
    try {
      const actualizado = await actualizarContacto(correo, telefono);
      setPerfil(actualizado);
      setExito('Tus datos de contacto se actualizaron correctamente.');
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
        <div className="card">Cargando...</div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Mi Perfil" />

      {error && <div className="auth-card__error">{error}</div>}

      {perfil && (
        <div className="card">
          <h3>Mis datos</h3>
          <div className="modal__row">
            <span>DNI</span>
            <span>{perfil.dni}</span>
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
            <span>{perfil.fechaNacimiento}</span>
          </div>
          <div className="modal__row">
            <span>Tipo de seguro</span>
            <span>{perfil.tipoSeguro}</span>
          </div>
          <p className="requisitos-box__aviso mt-16">
            Estos datos dependen del padrón de EsSalud y no se pueden editar desde aquí.
          </p>
        </div>
      )}

      <div className="card">
        <h3 id="perfil-contacto">Datos de contacto</h3>
        <form onSubmit={handleSubmit}>
          <label className="field-label">Correo electrónico</label>
          <TextInput
            icon="✉"
            type="email"
            placeholder="Correo (para tus notificaciones de citas)"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            error={correo && !correoValido ? 'Ingresa un correo válido.' : ''}
            required
          />
          <label className="field-label">Celular</label>
          <TextInput icon="📱" placeholder="Celular" value={telefono} onChange={(e) => setTelefono(e.target.value)} />

          {exito && <div className="requisitos-box mt-16">{exito}</div>}

          <Button
            type="submit"
            variant="primary"
            className="btn-block mt-16"
            disabled={!correoValido || guardando}
          >
            {guardando ? 'Guardando...' : 'Guardar cambios'}
          </Button>
        </form>
      </div>
    </div>
  );
}
