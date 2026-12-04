import { useLayoutEffect, useState } from 'react';
import { Info, X } from 'lucide-react';
import { useGuide } from '../../context/GuideContext.jsx';

const ANCHO_TOOLTIP = 340;
const MARGEN = 16;

// Tooltip de la guía paso a paso.
//
// Antes se resaltaba el elemento subiéndole el z-index y poniéndole una
// sombra gigante; esa sombra se pintaba ENCIMA del tooltip (y dentro de
// contenedores con su propio z-index el elemento quedaba debajo del
// fondo oscuro), por eso la tarjeta blanca se veía apagada, "detrás".
//
// Ahora todo vive en una sola capa fija sobre la página:
//   1. un "foco" transparente del tamaño del elemento, cuya sombra
//      oscurece el resto de la pantalla,
//   2. el tooltip, siempre por encima del foco.
// No se toca el z-index de los elementos de la página.
export default function GuideTooltip() {
  const { activeGuideKey, currentStep, next, skipAll, stepIndex, totalSteps, esUltimoPaso } = useGuide();
  const [layout, setLayout] = useState(null);

  useLayoutEffect(() => {
    if (!currentStep) {
      setLayout(null);
      return undefined;
    }
    const el = currentStep.targetId ? document.getElementById(currentStep.targetId) : null;
    if (el) el.scrollIntoView({ block: 'center', behavior: 'instant' });

    const calcular = () => {
      const ancho = Math.min(ANCHO_TOOLTIP, window.innerWidth - MARGEN * 2);
      if (!el) {
        setLayout({ foco: null, tooltip: { top: window.innerHeight / 2 - 110, left: window.innerWidth / 2 - ancho / 2, ancho } });
        return;
      }
      const r = el.getBoundingClientRect();
      const foco = { top: r.top - 6, left: r.left - 6, width: r.width + 12, height: r.height + 12 };
      const altoAprox = 200;
      // Debajo del elemento si cabe; si no, encima.
      const cabeAbajo = r.bottom + 14 + altoAprox < window.innerHeight;
      const top = cabeAbajo ? r.bottom + 14 : Math.max(MARGEN, r.top - 14 - altoAprox);
      const left = Math.min(Math.max(r.left, MARGEN), window.innerWidth - ancho - MARGEN);
      setLayout({ foco, tooltip: { top, left, ancho } });
    };

    calcular();
    window.addEventListener('resize', calcular);
    window.addEventListener('scroll', calcular, true);
    // Respaldo: si la página sigue cargando contenido, recalcula.
    const observer = new MutationObserver(calcular);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('resize', calcular);
      window.removeEventListener('scroll', calcular, true);
      observer.disconnect();
    };
  }, [currentStep]);

  if (!activeGuideKey || !currentStep || !layout) return null;

  const { foco, tooltip } = layout;

  return (
    <div className="guide-layer" role="dialog" aria-modal="true" aria-labelledby="guide-title">
      {/* Bloquea clics en la página mientras la guía está abierta */}
      <div className={`guide-blocker ${foco ? '' : 'guide-blocker--dim'}`} />
      {foco && <div className="guide-spotlight" style={foco} />}

      <div className="guide-tooltip" style={{ top: tooltip.top, left: tooltip.left, width: tooltip.ancho }}>
        <div className="guide-tooltip__header">
          <span className="guide-tooltip__icon">
            <Info size={16} strokeWidth={2.4} aria-hidden="true" />
          </span>
          <strong id="guide-title">{currentStep.title}</strong>
          <button type="button" className="guide-tooltip__close" onClick={skipAll} aria-label="Cerrar guía">
            <X size={16} aria-hidden="true" />
          </button>
        </div>
        <p className="guide-tooltip__text">{currentStep.text}</p>
        <div className="guide-tooltip__footer">
          {totalSteps > 1 ? (
            <span className="guide-tooltip__progress">
              Paso {stepIndex + 1} de {totalSteps}
            </span>
          ) : (
            <button type="button" className="guide-tooltip__skip" onClick={skipAll}>
              Omitir
            </button>
          )}
          <div className="guide-tooltip__actions">
            {totalSteps > 1 && !esUltimoPaso && (
              <button type="button" className="guide-tooltip__skip" onClick={skipAll}>
                Omitir todo
              </button>
            )}
            <button type="button" className="btn btn-primary btn-sm" onClick={next} autoFocus>
              {esUltimoPaso ? 'Entendido' : 'Siguiente'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
