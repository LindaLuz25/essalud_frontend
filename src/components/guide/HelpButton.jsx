import { BookOpen } from 'lucide-react';
import { useGuide } from '../../context/GuideContext.jsx';

// Botón "Manual de ayuda" fijo arriba a la derecha. Relanza la guía de la
// página activa, aunque el usuario la haya omitido antes.
export default function HelpButton() {
  const { currentPageKey, replay } = useGuide();
  if (!currentPageKey) return null;
  return (
    <button
      type="button"
      className="help-button"
      title="Ver la guía paso a paso de esta página"
      onClick={() => replay(currentPageKey)}
    >
      <BookOpen size={16} strokeWidth={2.2} aria-hidden="true" />
      <span className="help-button__full">Manual de ayuda</span>
      <span className="help-button__short">Ayuda</span>
    </button>
  );
}
