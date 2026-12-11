import { useEffect, useState } from 'react';
import { usePageGuide } from '../hooks/usePageGuide.js';
import { misCitas, cancelarCita, aceptarReprogramacion, rechazarReprogramacion } from '../api/citas.js';
import { listarRequisitos } from '../api/especialidades.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import Tabs from '../components/ui/Tabs.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { CalendarDays, Clock, Building2, UserRound, ClipboardList } from 'lucide-react';
import { formatearFechaLarga, formatearHora } from '../utils/formato.js';

const PASOS_GUIA = [
  {
    targetId: 'citas-tabs',
    title: 'Citas Programadas',
    text: 'En "Pendientes" ves las citas que todavía no ocurren; desde aquí puedes cancelarlas si ya no puedes asistir. En "Historial" quedan las citas canceladas y las que ya pasaron. Revisa también los requisitos que debes traer antes de asistir.',
  },
];

const ETIQUETAS_ESTADO = {
  PENDIENTE: 'Cita por Atender',
  PENDIENTE_REPROGRAMACION: 'Reprogramación pendiente',
  CANCELADA: 'Cancelada',
  FINALIZADA: 'Finalizada', // cita pendiente cuya fecha y hora ya pasaron
  ASISTIO: 'Asistió',
  NO_ASISTIO: 'No asistió',
};

// true si la fecha y hora de inicio de la cita ya pasaron.
function yaPaso(cita) {
  const [anio, mes, dia] = cita.horario.fecha.split('-').map(Number);
  const [h, m] = cita.horario.horaInicio.split(':').map(Number);
  return new Date(anio, mes - 1, dia, h, m) <= new Date();
}

// Estado que se muestra: una cita pendiente que ya pasó figura como
// "Finalizada" y se mueve al historial.
function estadoVisible(cita) {
  return cita.estado === 'PENDIENTE' && yaPaso(cita) ? 'FINALIZADA' : cita.estado;
}

// Pendientes = citas que todavía no ocurren (o con una propuesta de
// reprogramación por responder). Todo lo demás va al Historial.
function esPendiente(cita) {
  const estado = estadoVisible(cita);
  return estado === 'PENDIENTE' || estado === 'PENDIENTE_REPROGRAMACION';
}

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
      <strong>
        <ClipboardList size={16} aria-hidden="true" /> Ten en cuenta, debes traer:
      </strong>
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
// los botones de cancelar mientras la cita está
// PENDIENTE_REPROGRAMACION. El paciente elige una opción y confirma, o
// rechaza todas.
function PropuestaReprogramacion({ cita, onAceptar, onRechazar, disabled }) {
  // Las opciones cuya fecha y hora ya pasaron no se muestran.
  const opciones = (cita.opcionesReprogramacion || []).filter((op) => !yaPaso({ horario: op }));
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
              <strong>
                {formatearFechaLarga(op.fecha)} · {formatearHora(op.horaInicio)}
              </strong>
              <br />
              {op.nombreMedico} — {op.centroAsistencial}
            </span>
          </label>
        ))}
      </div>

      <div className="modal__actions">
        <Button variant="primary" onClick={() => onAceptar(elegido)} disabled={disabled || !elegido}>
          Aceptar esta opción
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
          .filter(esPendiente)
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

  const citasFiltradas = citas.filter((c) => (tab === 'activas' ? esPendiente(c) : !esPendiente(c)));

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
            { value: 'activas', label: 'Pendientes' },
            { value: 'historial', label: 'Historial' },
          ]}
          active={tab}
          onChange={setTab}
        />
      </div>

      {error && <div className="alert alert--error">{error}</div>}
      {cargando && <p className="muted">Cargando tus citas...</p>}
      {!cargando && citasFiltradas.length === 0 && <EmptyState message="¡No tenemos citas que mostrar!" />}

      {citasFiltradas.map((cita) => (
        <div key={cita.idCita} className="card cita-card">
          <div className="flex-between">
            <strong className="cita-card__title">{cita.horario.nombreEspecialidad}</strong>
            <EstadoBadge estado={estadoVisible(cita)} />
          </div>
          <ul className="cita-card__info">
            <li>
              <UserRound size={16} aria-hidden="true" /> {cita.horario.nombreMedico}
            </li>
            <li>
              <CalendarDays size={16} aria-hidden="true" /> {formatearFechaLarga(cita.horario.fecha)}
            </li>
            <li>
              <Clock size={16} aria-hidden="true" /> Hora de inicio: {formatearHora(cita.horario.horaInicio)}
            </li>
            <li>
              <Building2 size={16} aria-hidden="true" /> {cita.horario.centroAsistencial}
            </li>
          </ul>
          {cita.motivoCancelacion && <p className="muted">Motivo: {cita.motivoCancelacion}</p>}

          {esPendiente(cita) && (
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

          {estadoVisible(cita) === 'PENDIENTE' && (
            <div className="modal__actions">
              <Button variant="danger" onClick={() => abrirCancelar(cita)} disabled={accionEnCurso}>
                Cancelar Cita
              </Button>
            </div>
          )}
        </div>
      ))}

      {citaCancelar && (
        <Modal title="Cancelar Cita" tone="danger" onClose={() => setCitaCancelar(null)}>
          <p>¿Está seguro de cancelar su cita?</p>
          <div className="modal__row">
            <span>Fecha de Cita</span>
            <span>{formatearFechaLarga(citaCancelar.horario.fecha)}</span>
          </div>
          <div className="modal__row">
            <span>Hora de inicio</span>
            <span>{formatearHora(citaCancelar.horario.horaInicio)}</span>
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
            <Button variant="danger" onClick={confirmarCancelacion} disabled={accionEnCurso}>
              {accionEnCurso ? 'Cancelando...' : 'Sí, cancelar'}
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
