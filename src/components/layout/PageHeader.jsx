import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

// Barra oscura con flecha "volver" + título (como en la web real).
export default function PageHeader({ title, back = true }) {
  const navigate = useNavigate();
  return (
    <div className="page-header">
      {back && (
        <button type="button" className="page-header__back" onClick={() => navigate(-1)} aria-label="Volver">
          <ArrowLeft size={20} />
        </button>
      )}
      <h2>{title}</h2>
    </div>
  );
}
