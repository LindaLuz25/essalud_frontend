import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePageGuide } from '../hooks/usePageGuide.js';
import { listarEspecialidades } from '../api/especialidades.js';
import { listarMedicos } from '../api/medicos.js';
import { consultarAgendaMedico } from '../api/horarios.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

const PASOS_GUIA = [
  {
    targetId: 'agenda-medico-filtros',
    title: 'Agenda de Médico',
    text: 'Elige la especialidad y el médico (por ejemplo, tu médico de cabecera) para ver qué días y horarios tiene programados en el mes. Esto es solo informativo: no reserva ningún cupo por ti.',
  },
];

const MESES_LARGOS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

function formatearFechaLarga(fechaIso) {
  // fechaIso viene como "YYYY-MM-DD"; se arma la fecha con componentes
  // sueltos (no "new Date(fechaIso)") para no arrastrar corrimiento de
  // huso horario al parsear el string como UTC.
  const [anio, mes, dia] = fechaIso.split('-').map(Number);
  const fecha = new Date(anio, mes - 1, dia);
  const diaSemana = fecha.toLocaleDateString('es-PE', { weekday: 'long' });
  return `${diaSemana.charAt(0).toUpperCase()}${diaSemana.slice(1)} ${dia} de ${MESES_LARGOS[mes - 1]}`;
}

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

  function mesAnterior() {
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

  const diasAgrupados = useMemo(() => {
    if (!agenda) return [];
    const porFecha = new Map();
    for (const bloque of agenda) {
      if (!porFecha.has(bloque.fecha)) porFecha.set(bloque.fecha, []);
      porFecha.get(bloque.fecha).push(bloque);
    }
    return Array.from(porFecha.entries());
  }, [agenda]);

  const medicoElegido = medicos.find((m) => m.cmp === cmpMedico);

  return (
    <div>
      <PageHeader title="Agenda de Médico" />

      <div id="agenda-medico-filtros" className="card">
        <p className="requisitos-box__aviso" style={{ marginBottom: 12 }}>
          Consulta los días y horarios programados de un médico para planificar tu próxima cita
          (útil si ya tienes un médico de cabecera). Esta consulta es solo informativa: no reserva
          ni asigna ningún cupo.
        </p>

        <div className="agenda-medico__filtros">
          <div className="input-group" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <label className="field-label">Especialidad</label>
            <select
              className="input-group__field"
              value={idEspecialidad}
              onChange={(e) => elegirEspecialidad(e.target.value)}
            >
              <option value="">Selecciona...</option>
              {especialidades.map((esp) => (
                <option key={esp.idEspecialidad} value={esp.idEspecialidad}>
                  {esp.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="input-group" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <label className="field-label">Médico</label>
            <select
              className="input-group__field"
              value={cmpMedico}
              onChange={(e) => elegirMedico(e.target.value)}
              disabled={!idEspecialidad || cargandoMedicos}
            >
              <option value="">Selecciona...</option>
              {medicos.map((m) => (
                <option key={m.cmp} value={m.cmp}>
                  {m.nombreCompleto}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && <div className="auth-card__error">{error}</div>}

      {cmpMedico && (
        <div className="card">
          <div className="flex-between">
            <Button variant="outline" className="btn-sm" onClick={mesAnterior} disabled={cargandoAgenda}>
              ‹ Anterior
            </Button>
            <strong style={{ textTransform: 'capitalize' }}>
              {MESES_LARGOS[mes - 1]} {anio}
            </strong>
            <Button variant="outline" className="btn-sm" onClick={mesSiguiente} disabled={cargandoAgenda}>
              Siguiente ›
            </Button>
          </div>

          {medicoElegido && (
            <p style={{ marginTop: 10, color: 'var(--color-text-muted)' }}>
              {medicoElegido.nombreCompleto} — {medicoElegido.centroAsistencial}
            </p>
          )}

          <div className="section-title">Días programados</div>

          {!cargandoAgenda && diasAgrupados.length === 0 && (
            <EmptyState message="Este médico no tiene atenciones programadas en este mes." />
          )}

          {diasAgrupados.map(([fecha, bloques]) => (
            <div key={fecha} className="card" style={{ boxShadow: 'none', border: '1px solid var(--color-border)' }}>
              <strong>{formatearFechaLarga(fecha)}</strong>
              <div className="opciones-reprogramacion__lista" style={{ marginTop: 8 }}>
                {bloques.map((b) => (
                  <div key={`${fecha}-${b.horaInicio}`} className="flex-between">
                    <span>
                      {b.horaInicio} - {b.horaFin}
                    </span>
                    <span className={`status-badge status-badge--${b.disponible ? 'confirmada' : 'cancelada'}`}>
                      {b.disponible ? 'Disponible' : 'Ocupado'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {diasAgrupados.length > 0 && (
            <Button variant="primary" className="btn-block mt-16" onClick={() => navigate('/reservar-cita')}>
              Ir a reservar una cita
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
