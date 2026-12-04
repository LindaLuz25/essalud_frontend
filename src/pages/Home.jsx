import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarPlus, CalendarCheck, CalendarDays, Info, BellRing, ChevronRight } from 'lucide-react';
import { usePageGuide } from '../hooks/usePageGuide.js';
import { useAuth } from '../context/AuthContext.jsx';
import { misCitas } from '../api/citas.js';
import RowLink from '../components/ui/RowLink.jsx';

const PASOS_GUIA = [
  {
    targetId: 'home-agendar',
    title: 'Agendar Cita',
    text: 'Presiona aquí para elegir especialidad, médico y horario, y agendar tu cita médica.',
  },
  {
    targetId: 'home-mis-citas',
    title: 'Mis Citas',
    text: 'Aquí puedes ver el estado de tus citas programadas o cancelarlas si ya no puedes asistir.',
  },
];

export default function Home() {
  usePageGuide('home', PASOS_GUIA);
  const navigate = useNavigate();
  const { auth } = useAuth();

  // HU-11: si el área administrativa (EFI) propuso reprogramar alguna
  // cita, se avisa apenas entra a Inicio. Falla en silencio.
  const [tieneReprogramacionPendiente, setTieneReprogramacionPendiente] = useState(false);

  useEffect(() => {
    misCitas()
      .then((citas) => setTieneReprogramacionPendiente(citas.some((c) => c.estado === 'PENDIENTE_REPROGRAMACION')))
      .catch(() => {});
  }, []);

  return (
    <div>
      <div className="welcome">
        <h1>¡Hola!</h1>
        <p>Cuenta {auth?.username} · ¿Qué deseas hacer hoy?</p>
      </div>

      {tieneReprogramacionPendiente && (
        <button type="button" className="alert alert--info alert--action" onClick={() => navigate('/citas')}>
          <BellRing size={20} aria-hidden="true" />
          <span>
            <strong>Tienes una propuesta de reprogramación de cita</strong>
            <br />
            Ingresa a "Mis Citas" para ver el motivo y aceptarla o rechazarla.
          </span>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      )}

      <button type="button" id="home-agendar" className="banner banner--teal" onClick={() => navigate('/reservar-cita')}>
        <span className="banner__icon" aria-hidden="true">
          <CalendarPlus size={26} />
        </span>
        <span className="banner__text">
          Agendar cita médica
          <small>Elige especialidad, médico y horario</small>
        </span>
        <ChevronRight size={22} aria-hidden="true" />
      </button>

      <div className="section-title">Citas</div>
      <RowLink
        id="home-mis-citas"
        icon={CalendarCheck}
        title="Mis Citas"
        subtitle="Consulta o cancela tus citas"
        onClick={() => navigate('/citas')}
      />
      <RowLink
        icon={CalendarDays}
        title="Agenda Médica"
        subtitle="Consulta días y horarios de un médico específico"
        onClick={() => navigate('/agenda-medico')}
      />

      <div className="section-title">Orientación</div>
      <RowLink
        icon={Info}
        title="Información General"
        subtitle="Preguntas frecuentes sobre el proceso"
        onClick={() => navigate('/informacion')}
      />
    </div>
  );
}
