// Réplica del estado vacío "enfermerita" que se ve en Citas Pendientes /
// Atenciones Realizadas de la web real: ícono + mensaje corto.
export default function EmptyState({ message = 'No tenemos información que mostrar!' }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon" aria-hidden="true">
        🩺
      </div>
      <p>{message}</p>
    </div>
  );
}
