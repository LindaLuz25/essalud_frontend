import { Stethoscope } from 'lucide-react';

export default function EmptyState({ message = '¡No tenemos información que mostrar!' }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon" aria-hidden="true">
        <Stethoscope size={34} />
      </div>
      <p>{message}</p>
    </div>
  );
}
