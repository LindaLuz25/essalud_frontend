import { useNavigate } from 'react-router-dom';

// Barra oscura con flecha "volver" + título, igual a "Citas Programadas",
// "Reservar Cita", etc. en la web real.
export default function PageHeader({ title, back = true }) {
  const navigate = useNavigate();
  return (
    <div className="page-header">
      {back && (
        <button type="button" className="page-header__back" onClick={() => navigate(-1)} aria-label="Volver">
          ←
        </button>
      )}
      <h2>{title}</h2>
    </div>
  );
}
