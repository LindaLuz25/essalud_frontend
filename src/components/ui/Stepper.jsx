import { Check } from 'lucide-react';

// Stepper de "Agendar Cita": Especialidad -> Médico -> Horario -> Confirmar
export default function Stepper({ steps, activeIndex }) {
  return (
    <ol className="stepper">
      {steps.map((label, i) => {
        const estado = i < activeIndex ? 'done' : i === activeIndex ? 'active' : 'todo';
        return (
          <li key={label} className={`stepper__item stepper__item--${estado}`}>
            <div className="stepper__circle">{estado === 'done' ? <Check size={18} strokeWidth={3} /> : i + 1}</div>
            <span className="stepper__label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
