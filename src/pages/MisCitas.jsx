import { useEffect, useState } from 'react';
import { usePageGuide } from '../hooks/usePageGuide.js';
import { misCitas, cancelarCita, aceptarReprogramacion, rechazarReprogramacion } from '../api/citas.js';
import { listarRequisitos } from '../api/especialidades.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import Tabs from '../components/ui/Tabs.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

const PASOS_GUIA = [
  {
    targetId: 'citas-tabs',
    title: 'Citas Programadas',
    text: 'Aquí ves tus citas activas y tu historial. La confirmación de la cita la hace el área administrativa cuando te llama por teléfono; desde aquí puedes cancelarla si ya no puedes asistir. Revisa también los requisitos que debes traer antes de asistir.',
  },
];

const ACTIVAS = ['PENDIENTE', 'CONFIRMADA', 'PENDIENTE_REPROGRAMACION'];

const ETIQUETAS_ESTADO = {
  PENDIENTE_REPROGRAMACION: 'Reprogramación pendiente',
};

function EstadoBadge({ estado }) {
  return (
    <span className={`status-badge status-badge--${estado.toLowerCase()}`}>
      {ETIQUETAS_ESTADO[estado] || estado}
    </span>
  );
}

// HU-07/RF-09: recordatorio de requisitos y recomendaciones antes de la
// atención (ej. traer análisis de sangre, radiografías), para que el
// paciente no llegue a su cita sin lo que necesita.
function RequisitosReminder({ requisitos }) {
  if (!requisitos || requisitos.length === 0) return null;
  return (
    <div className="requisitos-box">
      <strong>Ten en cuenta, debes traer:</strong>
      <ul>
        {requisitos.map((r) => (
          <li key={r.idRequisito}>
            {r.nombre} {r.obligatorio ? <span className="badge-obligatorio">obligatorio</span> : <span className="badge-recomendado">recomendado</span>}
            {r.descripcion && <span> — {r.descripcion}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

// HU-11: aviso de que el área administrativa (EFI) propuso reprogramar
// esta cita, con una o varias opciones de horario. Se muestra en vez de
// los botones Confirmar/Cancelar mientras la cita está
// PENDIENTE_REPROGRAMACION. El paciente elige una opción y confirma, o
// rechaza todas.
function PropuestaReprogramacion({ cita, onAceptar, onRechazar, disabled }) {
  const opciones = cita.opcionesReprogramacion || [];
  const [elegido, setElegido] = useState(opciones.length === 1 ? opciones[0].idHorario : null);

  if (opciones.length === 0) return null;

  return (
    <div className="reprogramacion-box">
      <strong>
        {opciones.length === 1
          ? 'Tienes una propuesta de reprogramación'
          : `Tienes ${opciones.length} opciones de reprogramación — elige la que más te convenga`}
      </strong>
      <p>Motivo: {cita.motivoReprogramacion || 'No especificado'}</p>

      <div className="opciones-reprogramacion__lista">
        {opciones.map((op) => (
          <label key={op.idHorario} className="opciones-reprogramacion__item">
            <input
              type="radio"
              name={`opcion-reprogramacion-${cita.idCita}`}
              value={op.idHorario}
              checked={elegido === op.idHorario}
              onChange={() => setElegido(op.idHorario)}
              disabled={disabled}
            />
            <span>
              <strong>{op.fecha} · {op.horaInicio}</strong>
              <br />
              {op.nombreMedico} — {op.centroAsistencial}
            </span>
          </label>
        ))}
      </div>

      <div className="modal__actions">
        <Button variant="primary" onClick={() => onAceptar(elegido)} disabled={disabled || !elegido}>
          Confirmar esta opción
        </Button>
        <Button variant="danger" onClick={onRechazar} disabled={disabled}>
          Rechazar todas
        </Button>
      </div>
    </div>
  );
}

export default function MisCitas() {
  usePageGuide('misCitas', PASOS_GUIA);

  const [citas, setCitas] = useState([]);
  const [tab, setTab] = useState('activas');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [requisitosPorEspecialidad, setRequisitosPorEspecialidad] = useState({});

  const [citaCancelar, setCitaCancelar] = useState(null);
  const [motivoCancelar, setMotivoCancelar] = useState('');
  const [accionEnCurso, setAccionEnCurso] = useState(false);

  function recargar() {
    setCargando(true);
    misCitas()
      .then(setCitas)
      .catch((err) => setError(err.mensaje))
      .finally(() => setCargando(false));
  }

  useEffect(recargar, []);

  // Trae los requisitos (HU-07) de cada especialidad que aparece entre
  // las citas ACTIVAS, una sola vez por especialidad (se cachean acá).
  useEffect(() => {
    const idsActivos = Array.from(
      new Set(
        citas
          .filter((c) => ACTIVAS.includes(c.estado))
          .map((c) => c.horario.idEspecialidad)
      )
    ).filter((id) => !(id in requisitosPorEspecialidad));

    if (idsActivos.length === 0) return;

    idsActivos.forEach((idEspecialidad) => {
      listarRequisitos(idEspecialidad)
        .then((data) => setRequisitosPorEspecialidad((prev) => ({ ...prev, [idEspecialidad]: data })))
        .catch(() => setRequisitosPorEspecialidad((prev) => ({ ...prev, [idEspecialidad]: [] })));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [citas]);

  const citasFiltradas = citas.filter((c) => (tab === 'activas' ? ACTIVAS.includes(c.estado) : !ACTIVAS.includes(c.estado)));

  function abrirCancelar(cita) {
    setCitaCancelar(cita);
    setMotivoCancelar('');
  }

  async function confirmarCancelacion() {
    setAccionEnCurso(true);
    try {
      await cancelarCita(citaCancelar.idCita, motivoCancelar || 'Cancelada por el asegurado');
      setCitaCancelar(null);
      recargar();
    } catch (err) {
      setError(err.mensaje);
    } finally {
      setAccionEnCurso(false);
    }
  }

  async function handleAceptarReprogramacion(cita, idHorarioElegido) {
    setAccionEnCurso(true);
    try {
      await aceptarReprogramacion(cita.idCita, idHorarioElegido);
      recargar();
    } catch (err) {
      setError(err.mensaje);
    } finally {
      setAccionEnCurso(false);
    }
  }

  async function handleRechazarReprogramacion(cita) {
    setAccionEnCurso(true);
    try {
      await rechazarReprogramacion(cita.idCita);
      recargar();
    } catch (err) {
      setError(err.mensaje);
    } finally {
      setAccionEnCurso(false);
    }
  }

  return (
    <div>
      <PageHeader title="Citas Programadas" />
      <div id="citas-tabs">
        <Tabs
          tabs={[
            { value: 'activas', label: 'Activas' },
            { value: 'historial', label: 'Historial' },
          ]}
          active={tab}
          onChange={setTab}
        />
      </div>

      {error && <div className="auth-card__error">{error}</div>}
      {!cargando && citasFiltradas.length === 0 && <EmptyState message="No tenemos citas que mostrar!" />}

      {citasFiltradas.map((cita) => (
        <div key={cita.idCita} className="card">
          <div className="flex-between">
            <strong>{cita.horario.nombreEspecialidad}</strong>
            <EstadoBadge estado={cita.estado} />
          </div>
          <p>
            {cita.horario.nombreMedico}
            <br />
            {cita.horario.fecha} · {cita.horario.horaInicio}
            <br />
            {cita.horario.centroAsistencial}
          </p>
          {cita.motivoCancelacion && <p>Motivo: {cita.motivoCancelacion}</p>}

          {ACTIVAS.includes(cita.estado) && (
            <RequisitosReminder requisitos={requisitosPorEspecialidad[cita.horario.idEspecialidad]} />
          )}

          {cita.estado === 'PENDIENTE_REPROGRAMACION' && (
            <PropuestaReprogramacion
              cita={cita}
              onAceptar={(idHorarioElegido) => handleAceptarReprogramacion(cita, idHorarioElegido)}
              onRechazar={() => handleRechazarReprogramacion(cita)}
              disabled={accionEnCurso}
            />
          )}

          {ACTIVAS.includes(cita.estado) && cita.estado !== 'PENDIENTE_REPROGRAMACION' && (
            <>
              {cita.estado === 'PENDIENTE' && (
                <p className="requisitos-box__aviso">
                  El área administrativa te llamará para confirmar esta cita antes de la fecha de atención.
                </p>
              )}
              <div className="modal__actions">
                <Button variant="danger" onClick={() => abrirCancelar(cita)} disabled={accionEnCurso}>
                  Cancelar Cita
                </Button>
              </div>
            </>
          )}
        </div>
      ))}

      {citaCancelar && (
        <Modal title="Cancelar Cita" tone="danger" onClose={() => setCitaCancelar(null)}>
          <p>¿Está seguro de cancelar su cita?</p>
          <div className="modal__row">
            <span>Fecha de Cita</span>
            <span>{citaCancelar.horario.fecha}</span>
          </div>
          <div className="modal__row">
            <span>Hora de Cita</span>
            <span>{citaCancelar.horario.horaInicio}</span>
          </div>
          <div className="modal__row">
            <span>Especialidad</span>
            <span>{citaCancelar.horario.nombreEspecialidad}</span>
          </div>
          <div className="modal__row">
            <span>Médico</span>
            <span>{citaCancelar.horario.nombreMedico}</span>
          </div>
          <label className="field-label mt-16">Motivo (opcional)</label>
          <div className="input-group">
            <input
              className="input-group__field"
              value={motivoCancelar}
              onChange={(e) => setMotivoCancelar(e.target.value)}
              placeholder="Ej: ya no puedo asistir"
            />
          </div>
          <div className="modal__actions">
            <Button variant="primary" onClick={confirmarCancelacion} disabled={accionEnCurso}>
              Sí, Cancelar
            </Button>
            <Button variant="outline" onClick={() => setCitaCancelar(null)}>
              Cerrar
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
