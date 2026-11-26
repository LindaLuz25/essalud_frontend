// Stepper de "Reservar Cita": Especialidad -> Médico -> Horario -> Reservado
export default function Stepper({ steps, activeIndex }) {
  return (
    <div className="stepper">
      {steps.map((label, i) => (
        <div key={label} className="stepper__item">
          <div
            className={
              'stepper__circle ' +
              (i < activeIndex ? 'stepper__circle--done' : i === activeIndex ? 'stepper__circle--active' : '')
            }
          >
            {i + 1}
          </div>
          <span className="stepper__label">{label}</span>
          {i < steps.length - 1 && <div className="stepper__line" />}
        </div>
      ))}
    </div>
  );
}
