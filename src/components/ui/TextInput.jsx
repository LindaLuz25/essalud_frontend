// icon: un componente de lucide-react (ej. IdCard, Mail, Lock).
export default function TextInput({ icon: Icon, error, className = '', ...props }) {
  return (
    <div className={`field ${className}`}>
      <div className={`input-group ${error ? 'input-group--error' : ''}`}>
        {Icon && (
          <span className="input-group__icon" aria-hidden="true">
            <Icon size={18} />
          </span>
        )}
        <input className="input-group__field" aria-invalid={!!error} {...props} />
      </div>
      {error && <span className="input-group__error">{error}</span>}
    </div>
  );
}
