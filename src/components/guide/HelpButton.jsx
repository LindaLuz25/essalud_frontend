import { useGuide } from '../../context/GuideContext.jsx';

// Ícono "?" fijo arriba a la derecha (igual que en la web real). Relanza
// la guía de la página que esté activa en ese momento, sin importar si
// el usuario ya la había omitido antes.
export default function HelpButton() {
  const { currentPageKey, replay } = useGuide();
  if (!currentPageKey) return null;
  return (
    <button
      type="button"
      className="help-button"
      title="Ver guía de esta página"
      onClick={() => replay(currentPageKey)}
    >
      ?
    </button>
  );
}
