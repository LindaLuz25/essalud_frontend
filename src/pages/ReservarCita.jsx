import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePageGuide } from '../hooks/usePageGuide.js';
import { listarEspecialidades, listarRequisitos } from '../api/especialidades.js';
import { listarMedicos } from '../api/medicos.js';
import { buscarHorarios } from '../api/horarios.js';
import { agendarCita } from '../api/citas.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import Stepper from '../components/ui/Stepper.jsx';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

const ETAPAS = ['Especialidad', 'Médico', 'Horario', 'Confirmar'];

const PASOS_GUIA = [
  {
    targetId: 'reservar-especialidad-lista',
    title: 'Elige la Especialidad',
    text: 'Selecciona la especialidad médica que necesitas. Después vas a ver los médicos disponibles.',
  },
];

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

  // ready: !cargandoEspecialidades -> el tour no arranca hasta que la
  // lista de especialidades ya esté pintada (mismo motivo que en
  // Informacion.jsx: evita medir un contenedor todavía vacío).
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
    buscarHorarios({ idEspecialidad: especialidad.idEspecialidad, cmpMedico: m.cmp })
      .then((data) => {
        setHorarios(data);
        setPaso(2);
      })
      .catch((err) => setError(err.mensaje))
      .finally(() => setCargando(false));
  }

  function elegirHorario(h) {
    setHorario(h);
    setPaso(3);
  }

  function confirmar() {
    setCargando(true);
    setError('');
    agendarCita(horario.idHorario)
      .then((cita) => {
        setReservado(cita);
      })
      .catch((err) => setError(err.mensaje))
      .finally(() => setCargando(false));
  }

  if (reservado) {
    return (
      <div>
        <PageHeader title="Reservar Cita" back={false} />
        <div className="card text-center">
          <h2>¡Cita reservada!</h2>
          <p>
            {reservado.horario.nombreEspecialidad} con {reservado.horario.nombreMedico}
            <br />
            {reservado.horario.fecha} - {reservado.horario.horaInicio}
          </p>
          <p>Te enviamos la confirmación a tu correo registrado.</p>
          <Button variant="primary" onClick={() => navigate('/citas')}>
            Ver mis citas
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Reservar Cita" />
      <Stepper steps={ETAPAS} activeIndex={paso} />
      {error && <div className="auth-card__error">{error}</div>}

      {paso === 0 && (
        <div id="reservar-especialidad-lista" className="card">
          <h3>Especialidad</h3>
          {especialidades.length === 0 && !cargando && <EmptyState message="No hay especialidades disponibles por ahora." />}
          {especialidades.map((esp) => (
            <button
              key={esp.idEspecialidad}
              type="button"
              className="row-link"
              onClick={() => elegirEspecialidad(esp)}
            >
              <span className="row-link__icon">🩺</span>
              <span className="row-link__text">
                <strong>{esp.nombre}</strong>
                {esp.establecimientos?.length > 0 && <small>{esp.establecimientos.join(', ')}</small>}
              </span>
              <span className="row-link__chevron">›</span>
            </button>
          ))}
        </div>
      )}

      {paso === 1 && (
        <div className="card">
          <h3>Médico — {especialidad.nombre}</h3>
          {medicos.length === 0 && !cargando && <EmptyState message="No hay médicos disponibles para esta especialidad." />}
          {medicos.map((m) => (
            <button key={m.cmp} type="button" className="row-link" onClick={() => elegirMedico(m)}>
              <span className="row-link__icon">👨‍⚕️</span>
              <span className="row-link__text">
                <strong>{m.nombreCompleto}</strong>
                <small>{m.centroAsistencial}</small>
              </span>
              <span className="row-link__chevron">›</span>
            </button>
          ))}
        </div>
      )}

      {paso === 2 && (
        <div className="card">
          <h3>Horario — {medico.nombreCompleto}</h3>
          {horarios.length === 0 && !cargando && (
            <EmptyState message="No hay cupos disponibles con este médico por ahora." />
          )}
          {horarios.map((h) => (
            <button key={h.idHorario} type="button" className="row-link" onClick={() => elegirHorario(h)}>
              <span className="row-link__icon">🕒</span>
              <span className="row-link__text">
                <strong>
                  {h.fecha} · {h.horaInicio} - {h.horaFin}
                </strong>
                {h.liberadoPorCancelacion && <small>Cupo liberado recientemente</small>}
              </span>
              <span className="row-link__chevron">›</span>
            </button>
          ))}
        </div>
      )}

      {paso === 3 && horario && (
        <div className="card">
          <h3>Confirmar cita</h3>
          <div className="modal__row">
            <span>Especialidad</span>
            <span>{especialidad.nombre}</span>
          </div>
          <div className="modal__row">
            <span>Médico</span>
            <span>{medico.nombreCompleto}</span>
          </div>
          <div className="modal__row">
            <span>Fecha</span>
            <span>{horario.fecha}</span>
          </div>
          <div className="modal__row">
            <span>Hora</span>
            <span>{horario.horaInicio}</span>
          </div>
          <div className="modal__row">
            <span>Centro</span>
            <span>{horario.centroAsistencial}</span>
          </div>

          {requisitos.length > 0 && (
            <>
              <h4 className="mt-16">Requisitos y recomendaciones</h4>
              <ul>
                {requisitos.map((r) => (
                  <li key={r.idRequisito}>
                    {r.nombre} {r.obligatorio ? '(obligatorio)' : '(recomendado)'} — {r.descripcion}
                  </li>
                ))}
              </ul>
            </>
          )}

          <Button variant="primary" className="btn-block mt-16" onClick={confirmar} disabled={cargando}>
            {cargando ? 'Reservando...' : 'Reservar Cita'}
          </Button>
        </div>
      )}
    </div>
  );
}
