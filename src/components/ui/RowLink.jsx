// La fila blanca con ícono + texto + chevron ">" que se repite en todo
// el dashboard real (Citas Programadas, Recetas, etc.)
export default function RowLink({ icon, title, subtitle, onClick, tone = 'default', id }) {
  return (
    <button type="button" id={id} className={`row-link row-link--${tone}`} onClick={onClick}>
      <span className="row-link__icon">{icon}</span>
      <span className="row-link__text">
        <strong>{title}</strong>
        {subtitle && <small>{subtitle}</small>}
      </span>
      <span className="row-link__chevron">›</span>
    </button>
  );
}
