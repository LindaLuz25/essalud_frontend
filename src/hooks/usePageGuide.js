import { useEffect } from 'react';
import { useGuide } from '../context/GuideContext.jsx';

// Cada página llama usePageGuide('claveDeLaPagina', pasos, { ready }).
// Registra los pasos y marca esta página como "la activa" (para que el
// botón "?" del topbar sepa qué guía relanzar) siempre, pero SOLO intenta
// arrancar la guía automáticamente cuando ready === true.
//
// El parámetro "ready" existe porque varias páginas cargan su contenido
// de forma asíncrona (fetch a la API); si el tour arranca antes de que
// ese contenido se pinte, calcula la posición del tooltip contra un
// layout que todavía no existe (o es más chico de lo que va a ser) y el
// tooltip termina "atrapado" detrás de las tarjetas que cargan después.
// Pasa ready: !cargando en esas páginas.
export function usePageGuide(pageKey, steps, { ready = true } = {}) {
  const { registerSteps, startGuide, setCurrentPageKey } = useGuide();

  useEffect(() => {
    setCurrentPageKey(pageKey);
    return () => setCurrentPageKey(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageKey]);

  useEffect(() => {
    if (!ready) return;
    registerSteps(pageKey, steps);
    // Espera un frame extra: garantiza que el DOM ya pintó el contenido
    // condicionado por "ready" antes de medir posiciones.
    const id = requestAnimationFrame(() => startGuide(pageKey));
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageKey, ready]);
}
