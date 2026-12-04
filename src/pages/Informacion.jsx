import { useEffect, useState } from 'react';
import { usePageGuide } from '../hooks/usePageGuide.js';
import { listarInformacion } from '../api/informacion.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { ChevronDown, HelpCircle } from 'lucide-react';

const NOMBRES_CATEGORIA = {
  AGENDAMIENTO: 'Agendamiento',
  GESTION_CITAS: 'Gestión de citas',
  ATENCION: 'Atención',
};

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
      {error && <div className="alert alert--error">{error}</div>}
      <div id="informacion-lista" className="faq">
        {cargando && <p className="muted">Cargando preguntas frecuentes...</p>}
        {!cargando && items.length === 0 && <EmptyState message="¡No tenemos información que mostrar!" />}
        {items.map((item, i) => (
          // <details> nativo: acordeón accesible sin estado extra.
          <details
            key={item.idInformacion}
            id={i === 0 ? 'informacion-item-0' : undefined}
            className="faq__item"
            open={i === 0}
          >
            <summary>
              <HelpCircle size={18} className="faq__icon" aria-hidden="true" />
              <span className="faq__question">{item.titulo}</span>
              {item.categoria && (
                <span className="badge-categoria">{NOMBRES_CATEGORIA[item.categoria] || item.categoria}</span>
              )}
              <ChevronDown size={18} className="faq__chevron" aria-hidden="true" />
            </summary>
            <p className="faq__answer">{item.contenido}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
