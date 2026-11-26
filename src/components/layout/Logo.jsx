// Recreación simple del logo "EsSalud MiConsulta" visto en las capturas
// (ícono circular + texto en dos líneas). No es el asset oficial (no lo
// tenemos), es un logo propio con la misma paleta/estructura visual.
export default function Logo({ size = 'md' }) {
  return (
    <div className={`logo logo--${size}`}>
      <span className="logo__badge">+</span>
      <span className="logo__text">
        EsSalud
        <strong>MiConsulta</strong>
      </span>
    </div>
  );
}
