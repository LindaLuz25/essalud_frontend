import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePageGuide } from '../hooks/usePageGuide.js';
import { listarEspecialidades } from '../api/especialidades.js';
import { listarMedicos } from '../api/medicos.js';
import { consultarAgendaMedico } from '../api/horarios.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import SelectInput from '../components/ui/SelectInput.jsx';
import { Stethoscope, UserRound, ChevronLeft, ChevronRight, Clock, Building2 } from 'lucide-react';
import { MESES_LARGOS, formatearFechaLarga, formatearHora, agruparPorFecha } from '../utils/formato.js';

const PASOS_GUIA = [
  {
    targetId: 'agenda-medico-filtros',
    title: 'Agenda Médica',
    text: 'Elige la especialidad y el médico (por ejemplo, tu médico de cabecera) para ver qué días y horarios tiene programados en el mes. Esto es solo informativo: no reserva ningún cupo por ti.',
  },
];

export default function AgendaMedico() {
  const navigate = useNavigate();

  const hoy = new Date();
  const [especialidades, setEspecialidades] = useState([]);
  const [idEspecialidad, setIdEspecialidad] = useState('');
  const [medicos, setMedicos] = useState([]);
  const [cmpMedico, setCmpMedico] = useState('');
  const [anio, setAnio] = useState(hoy.getFullYear());
  const [mes, setMes] = useState(hoy.getMonth() + 1); // 1-12

  const [agenda, setAgenda] = useState(null);
  const [cargandoEspecialidades, setCargandoEspecialidades] = useState(true);
  const [cargandoMedicos, setCargandoMedicos] = useState(false);
  const [cargandoAgenda, setCargandoAgenda] = useState(false);
  const [error, setError] = useState('');

  usePageGuide('agendaMedico', PASOS_GUIA, { ready: !cargandoEspecialidades });

  useEffect(() => {
    listarEspecialidades()
      .then(setEspecialidades)
      .catch((err) => setError(err.mensaje))
      .finally(() => setCargandoEspecialidades(false));
  }, []);

  function elegirEspecialidad(id) {
    setIdEspecialidad(id);
    setCmpMedico('');
    setMedicos([]);
    setAgenda(null);
    setError('');
    if (!id) return;
    setCargandoMedicos(true);
    listarMedicos(Number(id))
      .then(setMedicos)
      .catch((err) => setError(err.mensaje))
      .finally(() => setCargandoMedicos(false));
  }

  function elegirMedico(cmp) {
    setCmpMedico(cmp);
    // Vuelve al mes actual cada vez que se elige un médico distinto, para
    // no quedar mirando "octubre" del médico anterior por accidente.
    setAnio(hoy.getFullYear());
    setMes(hoy.getMonth() + 1);
  }

  function cargarAgenda(anioConsulta, mesConsulta) {
    if (!cmpMedico) return;
    setCargandoAgenda(true);
    setError('');
    consultarAgendaMedico({ cmpMedico, anio: anioConsulta, mes: mesConsulta })
      .then(setAgenda)
      .catch((err) => setError(err.mensaje))
      .finally(() => setCargandoAgenda(false));
  }

  useEffect(() => {
    if (cmpMedico) cargarAgenda(anio, mes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cmpMedico, anio, mes]);

  // No se puede navegar a meses anteriores al actual (ya pasaron).
  const esMesActual = anio === hoy.getFullYear() && mes === hoy.getMonth() + 1;

  function mesAnterior() {
    if (esMesActual) return;
    if (mes === 1) {
      setMes(12);
      setAnio((a) => a - 1);
    } else {
      setMes((m) => m - 1);
    }
  }

  function mesSiguiente() {
    if (mes === 12) {
      setMes(1);
      setAnio((a) => a + 1);
    } else {
      setMes((m) => m + 1);
    }
  }

  const diasAgrupados = useMemo(() => (agenda ? agruparPorFecha(agenda) : []), [agenda]);

  const medicoElegido = medicos.find((m) => m.cmp === cmpMedico);

  return (
    <div>
      <PageHeader title="Agenda Médica" />

      <div id="agenda-medico-filtros" className="card">
        <p className="hint">
          Consulta los días y horarios programados de un médico para planificar tu próxima cita
          (útil si ya tienes un médico de cabecera). Esta consulta es solo informativa: no reserva
          ni asigna ningún cupo.
        </p>

        <div className="agenda-medico__filtros">
          <div>
            <label className="field-label" htmlFor="agenda-especialidad">Especialidad</label>
            <SelectInput
              id="agenda-especialidad"
              icon={Stethoscope}
              value={idEspecialidad}
              onChange={(e) => elegirEspecialidad(e.target.value)}
              placeholder="Selecciona..."
              options={especialidades.map((esp) => ({ value: esp.idEspecialidad, label: esp.nombre }))}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="agenda-medico">Médico</label>
            <SelectInput
              id="agenda-medico"
              icon={UserRound}
              value={cmpMedico}
              onChange={(e) => elegirMedico(e.target.value)}
              disabled={!idEspecialidad || cargandoMedicos}
              placeholder={cargandoMedicos ? 'Cargando...' : 'Selecciona...'}
              options={medicos.map((m) => ({ value: m.cmp, label: m.nombreCompleto }))}
            />
          </div>
        </div>
      </div>

      {error && <div className="alert alert--error">{error}</div>}

      {cmpMedico && (
        <div className="card">
          <div className="month-nav">
            <Button variant="outline" className="btn-sm btn-icon" onClick={mesAnterior} disabled={cargandoAgenda || esMesActual} aria-label="Mes anterior">
              <ChevronLeft size={18} /> Anterior
            </Button>
            <strong className="month-nav__label">
              {MESES_LARGOS[mes - 1]} {anio}
            </strong>
            <Button variant="outline" className="btn-sm btn-icon" onClick={mesSiguiente} disabled={cargandoAgenda} aria-label="Mes siguiente">
              Siguiente <ChevronRight size={18} />
            </Button>
          </div>

          {medicoElegido && (
            <p className="muted agenda-medico__doctor">
              <UserRound size={15} aria-hidden="true" /> {medicoElegido.nombreCompleto}
              <span className="dot-sep">·</span>
              <Building2 size={15} aria-hidden="true" /> {medicoElegido.centroAsistencial}
            </p>
          )}

          <div className="section-title">Días programados</div>

          {cargandoAgenda && <p className="muted">Cargando agenda...</p>}
          {!cargandoAgenda && diasAgrupados.length === 0 && (
            <EmptyState message="Este médico no tiene atenciones programadas en este mes." />
          )}

          {diasAgrupados.map(([fecha, bloques]) => (
            <div key={fecha} className="agenda-day">
              <strong className="agenda-day__date">{formatearFechaLarga(fecha)}</strong>
              <div className="agenda-day__slots">
                {bloques.map((b) => (
                  <span
                    key={`${fecha}-${b.horaInicio}`}
                    className={`agenda-slot ${b.disponible ? 'agenda-slot--libre' : 'agenda-slot--ocupado'}`}
                    title={b.disponible ? 'Disponible' : 'Ocupado'}
                  >
                    <Clock size={14} aria-hidden="true" /> {formatearHora(b.horaInicio)}
                    <small>{b.disponible ? 'Disponible' : 'Ocupado'}</small>
                  </span>
                ))}
              </div>
            </div>
          ))}

          {diasAgrupados.length > 0 && (
            <Button variant="primary" className="btn-block mt-16" onClick={() => navigate('/reservar-cita')}>
              Ir a agendar una cita
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
