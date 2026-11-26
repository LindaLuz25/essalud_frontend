import { useEffect, useState } from 'react';
import { usePageGuide } from '../hooks/usePageGuide.js';
import { listarInformacion } from '../api/informacion.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

const PASOS_GUIA = [
  {
    // Ancla a la PRIMERA tarjeta, no al contenedor completo: si ancla al
    // contenedor (que puede medir miles de píxeles con varias tarjetas),
    // el tooltip se calcula "rect.bottom" gigante y termina fuera de la
    // vista o tapado. Anclar a un elemento chico y concreto es más
    // confiable en cualquier página con listas.
    targetId: 'informacion-item-0',
    title: 'Información General',
    text: 'Aquí encuentras respuestas rápidas sobre el proceso de agendamiento y atención, para resolver tus dudas sin ir al módulo de admisión.',
  },
];

export default function Informacion() {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // ready: !cargando -> el tour no arranca hasta que las tarjetas ya
  // estén pintadas en pantalla (evita medir un contenedor vacío).
  usePageGuide('informacion', PASOS_GUIA, { ready: !cargando });

  useEffect(() => {
    listarInformacion()
      .then(setItems)
      .catch((err) => setError(err.mensaje))
      .finally(() => setCargando(false));
  }, []);

  return (
    <div>
      <PageHeader title="Información General" />
      {error && <div className="auth-card__error">{error}</div>}
      <div id="informacion-lista">
        {!cargando && items.length === 0 && <EmptyState message="No tenemos información que mostrar!" />}
        {items.map((item, i) => (
          <div key={item.idInformacion} id={i === 0 ? 'informacion-item-0' : undefined} className="card">
            <strong>{item.titulo}</strong>
            <p>{item.contenido}</p>
            {item.categoria && <span className="badge-nuevo">{item.categoria}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
