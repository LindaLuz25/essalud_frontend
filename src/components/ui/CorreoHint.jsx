import { MailCheck } from 'lucide-react';

// Aviso fijo junto al campo de correo (siempre visible, se resalta al
// escribir en el campo). Complementa la guía del "Manual de ayuda".
export default function CorreoHint() {
  return (
    <p className="field-hint" role="note">
      <MailCheck size={16} aria-hidden="true" />
      <span>
        Usa un <strong>correo válido</strong> al que tengas acceso: ahí te enviaremos la confirmación de tus citas,
        los avisos de cancelación o reprogramación y la confirmación de cambios en tus datos. Cada correo solo puede
        usarse en una cuenta.
      </span>
    </p>
  );
}
