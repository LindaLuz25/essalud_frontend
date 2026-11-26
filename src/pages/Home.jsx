import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePageGuide } from '../hooks/usePageGuide.js';
import { misCitas } from '../api/citas.js';
import RowLink from '../components/ui/RowLink.jsx';

const PASOS_GUIA = [
  {
    targetId: 'home-agendar',
    title: 'Agendar Cita',
    text: 'Presiona aquí para elegir especialidad, médico y horario, y reservar tu cita médica.',
  },
  {
    targetId: 'home-mis-citas',
    title: 'Mis Citas',
    text: 'Aquí puedes ver el estado de tus citas programadas, confirmarlas o cancelarlas.',
  },
];

export default function Home() {
  usePageGuide('home', PASOS_GUIA);
  const navigate = useNavigate();

  // HU-11: si el área administrativa (EFI) propuso reprogramar alguna
  // cita, se lo avisamos apenas entra a Inicio (no solo dentro de "Mis
  // Citas"). Falla en silencio: si no carga, simplemente no se ve el aviso.
  const [tieneReprogramacionPendiente, setTieneReprogramacionPendiente] = useState(false);

  useEffect(() => {
    misCitas()
      .then((citas) => setTieneReprogramacionPendiente(citas.some((c) => c.estado === 'PENDIENTE_REPROGRAMACION')))
      .catch(() => {});
  }, []);

  return (
    <div>
      {tieneReprogramacionPendiente && (
        <button type="button" className="reprogramacion-box" style={{ width: '100%', border: 'none', textAlign: 'left' }} onClick={() => navigate('/citas')}>
          <strong>Tienes una propuesta de reprogramación de cita</strong>
          <p>Ingresa a "Mis Citas" para ver el motivo y aceptarla o rechazarla.</p>
        </button>
      )}

      <button type="button" id="home-agendar" className="banner banner--teal" onClick={() => navigate('/reservar-cita')}>
        <span>Agendar cita médica</span>
        <span>›</span>
      </button>

      <div className="section-title">Citas</div>
      <RowLink
        id="home-mis-citas"
        icon="📅"
        title="Mis Citas"
        subtitle="Consulta, confirma o cancela"
        onClick={() => navigate('/citas')}
      />
      <RowLink
        icon="🗓"
        title="Agenda de Médico"
        subtitle="Consulta días y horarios de un médico específico"
        onClick={() => navigate('/agenda-medico')}
      />

      <div className="section-title">Orientación</div>
      <RowLink icon="ℹ" title="Información General" subtitle="Preguntas frecuentes sobre el proceso" onClick={() => navigate('/informacion')} />
    </div>
  );
}
