import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, UserRound, CheckCircle2, CalendarDays, Clock, Building2, ClipboardList } from 'lucide-react';
import { usePageGuide } from '../hooks/usePageGuide.js';
import { listarEspecialidades, listarRequisitos } from '../api/especialidades.js';
import { listarMedicos } from '../api/medicos.js';
import { buscarHorarios } from '../api/horarios.js';
import { agendarCita } from '../api/citas.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import Stepper from '../components/ui/Stepper.jsx';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import RowLink from '../components/ui/RowLink.jsx';
import { formatearFecha, formatearFechaLarga, formatearHora, agruparPorFecha } from '../utils/formato.js';

const ETAPAS = ['Especialidad', 'Médico', 'Horario', 'Confirmar'];

const PASOS_GUIA = [
  {
    targetId: 'reservar-especialidad-lista',
    title: 'Elige la Especialidad',
    text: 'Selecciona la especialidad médica que necesitas. Después vas a ver los médicos disponibles.',
  },
];

function DetalleFila({ icon: Icon, label, value }) {
  return (
    <div className="detail-row">
      <span className="detail-row__label">
        <Icon size={16} aria-hidden="true" /> {label}
      </span>
      <span className="detail-row__value">{value}</span>
    </div>
  );
}

export default function ReservarCita() {
  const navigate = useNavigate();

  const [paso, setPaso] = useState(0);
  const [especialidades, setEspecialidades] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [horarios, setHorarios] = useState([]);
  const [requisitos, setRequisitos] = useState([]);

  const [especialidad, setEspecialidad] = useState(null);
  const [medico, setMedico] = useState(null);
  const [horario, setHorario] = useState(null);

  const [cargando, setCargando] = useState(false);
  const [cargandoEspecialidades, setCargandoEspecialidades] = useState(true);
  const [error, setError] = useState('');
  const [reservado, setReservado] = useState(null);

  usePageGuide('reservarCita', PASOS_GUIA, { ready: !cargandoEspecialidades });

  useEffect(() => {
    listarEspecialidades()
      .then(setEspecialidades)
      .catch((err) => setError(err.mensaje))
      .finally(() => setCargandoEspecialidades(false));
  }, []);

  function elegirEspecialidad(esp) {
    setEspecialidad(esp);
    setMedico(null);
    setHorario(null);
    setError('');
    setCargando(true);
    Promise.all([listarMedicos(esp.idEspecialidad), listarRequisitos(esp.idEspecialidad)])
      .then(([medicosData, requisitosData]) => {
        setMedicos(medicosData);
        setRequisitos(requisitosData);
        setPaso(1);
      })
      .catch((err) => setError(err.mensaje))
      .finally(() => setCargando(false));
  }

  function elegirMedico(m) {
    setMedico(m);
    setHorario(null);
    setError('');
    setCargando(true);
    buscarHorarios({ idEspecialidad: especialidad.idEspecialidad })
      .then((data) => {
        // Con idEspecialidad el backend devuelve toda la especialidad:
        // se filtra aquí al médico elegido.
        setHorarios(data.filter((h) => h.cmpMedico === m.cmp));
        setPaso(2);
      })
      .catch((err) => setError(err.mensaje))
      .finally(() => setCargando(false));
  }

  function elegirHorario(h) {
    setHorario(h);
    setPaso(3);
  }

  function irAPaso(i) {
    // Permite volver a un paso anterior desde los botones "Cambiar".
    if (i < paso) setPaso(i);
  }

  function confirmar() {
    setCargando(true);
    setError('');
    agendarCita(horario.idHorario)
      .then(setReservado)
      .catch((err) => setError(err.mensaje))
      .finally(() => setCargando(false));
  }

  if (reservado) {
    return (
      <div>
        <PageHeader title="Agendar Cita" back={false} />
        <div className="card success-card">
          <CheckCircle2 size={56} className="success-card__icon" aria-hidden="true" />
          <h2>¡Cita agendada!</h2>
          <p className="success-card__lead">
            {reservado.horario.nombreEspecialidad} con {reservado.horario.nombreMedico}
          </p>
          <div className="success-card__detail">
            <DetalleFila icon={CalendarDays} label="Fecha" value={formatearFechaLarga(reservado.horario.fecha)} />
            <DetalleFila icon={Clock} label="Hora de inicio" value={formatearHora(reservado.horario.horaInicio)} />
            <DetalleFila icon={Building2} label="Centro" value={reservado.horario.centroAsistencial} />
          </div>
          <p className="muted">Te enviamos el detalle de tu cita a tu correo registrado.</p>
          <Button variant="primary" onClick={() => navigate('/citas')}>
            Ver mis citas
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Agendar Cita" />
      <Stepper steps={ETAPAS} activeIndex={paso} />
      {error && <div className="alert alert--error">{error}</div>}

      {paso > 0 && (
        <div className="selection-summary">
          {especialidad && (
            <button type="button" className="chip" onClick={() => irAPaso(0)} title="Cambiar especialidad">
              <Stethoscope size={14} /> {especialidad.nombre}
            </button>
          )}
          {paso > 1 && medico && (
            <button type="button" className="chip" onClick={() => irAPaso(1)} title="Cambiar médico">
              <UserRound size={14} /> {medico.nombreCompleto}
            </button>
          )}
          {paso > 2 && horario && (
            <button type="button" className="chip" onClick={() => irAPaso(2)} title="Cambiar horario">
              <Clock size={14} /> {formatearFecha(horario.fecha)} · {formatearHora(horario.horaInicio)}
            </button>
          )}
        </div>
      )}

      {paso === 0 && (
        <div id="reservar-especialidad-lista" className="card">
          <h3 className="card__title">Elige la especialidad</h3>
          {cargandoEspecialidades && <p className="muted">Cargando especialidades...</p>}
          {!cargandoEspecialidades && especialidades.length === 0 && (
            <EmptyState message="No hay especialidades disponibles por ahora." />
          )}
          {especialidades.map((esp) => (
            <RowLink
              key={esp.idEspecialidad}
              icon={Stethoscope}
              title={esp.nombre}
              subtitle={esp.establecimientos?.join(', ')}
              onClick={() => elegirEspecialidad(esp)}
            />
          ))}
        </div>
      )}

      {paso === 1 && (
        <div className="card">
          <h3 className="card__title">Elige el médico</h3>
          {medicos.length === 0 && !cargando && <EmptyState message="No hay médicos disponibles para esta especialidad." />}
          {medicos.map((m) => (
            <RowLink
              key={m.cmp}
              icon={UserRound}
              title={m.nombreCompleto}
              subtitle={m.centroAsistencial}
              onClick={() => elegirMedico(m)}
            />
          ))}
        </div>
      )}

      {paso === 2 && (
        <div className="card">
          <h3 className="card__title">Elige la fecha y hora de inicio</h3>
          {horarios.length === 0 && !cargando && <EmptyState message="No hay cupos disponibles con este médico por ahora." />}
          {agruparPorFecha(horarios).map(([fecha, lista]) => (
            <div key={fecha} className="slot-group">
              <div className="slot-group__date">
                <CalendarDays size={16} aria-hidden="true" /> {formatearFechaLarga(fecha)}
              </div>
              <div className="slot-group__times">
                {lista.map((h) => (
                  <button key={h.idHorario} type="button" className="slot" onClick={() => elegirHorario(h)}>
                    <Clock size={15} aria-hidden="true" /> {formatearHora(h.horaInicio)}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {paso === 3 && horario && (
        <div className="card">
          <h3 className="card__title">Confirma tu cita</h3>
          <DetalleFila icon={Stethoscope} label="Especialidad" value={especialidad.nombre} />
          <DetalleFila icon={UserRound} label="Médico" value={medico.nombreCompleto} />
          <DetalleFila icon={CalendarDays} label="Fecha" value={formatearFechaLarga(horario.fecha)} />
          <DetalleFila icon={Clock} label="Hora de inicio" value={formatearHora(horario.horaInicio)} />
          <DetalleFila icon={Building2} label="Centro" value={horario.centroAsistencial} />

          {requisitos.length > 0 && (
            <div className="requisitos-box">
              <strong>
                <ClipboardList size={16} aria-hidden="true" /> Requisitos y recomendaciones
              </strong>
              <ul>
                {requisitos.map((r) => (
                  <li key={r.idRequisito}>
                    {r.nombre}{' '}
                    {r.obligatorio ? (
                      <span className="badge-obligatorio">obligatorio</span>
                    ) : (
                      <span className="badge-recomendado">recomendado</span>
                    )}
                    {r.descripcion && <span> — {r.descripcion}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Button variant="primary" className="btn-block mt-16" onClick={confirmar} disabled={cargando}>
            {cargando ? 'Agendando...' : 'Agendar Cita'}
          </Button>
        </div>
      )}
    </div>
  );
}
