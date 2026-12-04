import { ChevronRight } from 'lucide-react';

// Fila blanca con ícono + texto + chevron, que se repite en todo el
// dashboard (Citas Programadas, especialidades, médicos, etc.).
// icon: componente de lucide-react.
export default function RowLink({ icon: Icon, title, subtitle, onClick, tone = 'default', id }) {
  return (
    <button type="button" id={id} className={`row-link row-link--${tone}`} onClick={onClick}>
      {Icon && (
        <span className="row-link__icon" aria-hidden="true">
          <Icon size={20} />
        </span>
      )}
      <span className="row-link__text">
        <strong>{title}</strong>
        {subtitle && <small>{subtitle}</small>}
      </span>
      <ChevronRight size={18} className="row-link__chevron" aria-hidden="true" />
    </button>
  );
}
