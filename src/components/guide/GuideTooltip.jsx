import { useLayoutEffect, useState } from 'react';
import { useGuide } from '../../context/GuideContext.jsx';

// Tooltip de guía: ícono "i", título, texto, "Omitir Todo" / "Siguiente"
// -- igual patrón que las capturas de la web real. Se posiciona cerca
// del elemento con id === currentStep.targetId; si no lo encuentra, cae
// al centro-inferior de la pantalla.
export default function GuideTooltip() {
  const { activeGuideKey, currentStep, next, skipAll, stepIndex, totalSteps, esUltimoPaso } = useGuide();
  const [pos, setPos] = useState(null);

  useLayoutEffect(() => {
    if (!currentStep) {
      setPos(null);
      return undefined;
    }
    const el = currentStep.targetId ? document.getElementById(currentStep.targetId) : null;

    const calcular = () => {
      if (el) {
        const rect = el.getBoundingClientRect();
        const left = Math.min(Math.max(rect.left, 16), window.innerWidth - 356);
        const top = Math.min(rect.bottom + 12, window.innerHeight - 220);
        setPos({ top, left });
      } else {
        setPos({ top: window.innerHeight - 220, left: window.innerWidth / 2 - 170 });
      }
    };

    calcular();
    if (el) el.classList.add('guide-highlight');
    window.addEventListener('resize', calcular);

    // Red de seguridad: si algo en la página sigue cambiando de tamaño
    // después de este primer cálculo (una lista que termina de cargar,
    // una imagen que recién define su alto, etc.), lo detecta y vuelve a
    // posicionar el tooltip en vez de quedar "atrapado" en la posición
    // vieja. usePageGuide ya evita la mayoría de estos casos con su
    // opción "ready", esto es un respaldo adicional.
    const observer = new MutationObserver(() => calcular());
    observer.observe(document.body, { childList: true, subtree: true, attributes: true });

    return () => {
      window.removeEventListener('resize', calcular);
      observer.disconnect();
      if (el) el.classList.remove('guide-highlight');
    };
  }, [currentStep]);

  if (!activeGuideKey || !currentStep || !pos) return null;

  return (
    <div className="guide-overlay">
      <div className="guide-tooltip" style={{ top: pos.top, left: pos.left }}>
        <div className="guide-tooltip__header">
          <span className="guide-tooltip__icon">i</span>
          <strong>{currentStep.title}</strong>
        </div>
        <p className="guide-tooltip__text">{currentStep.text}</p>
        <div className="guide-tooltip__footer">
          <button type="button" className="guide-tooltip__skip" onClick={skipAll}>
            Omitir Todo
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={next}>
            {esUltimoPaso ? 'Entendido' : 'Siguiente'}
          </button>
        </div>
        {totalSteps > 1 && (
          <div className="guide-tooltip__dots">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <span key={i} className={i === stepIndex ? 'dot dot--active' : 'dot'} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
