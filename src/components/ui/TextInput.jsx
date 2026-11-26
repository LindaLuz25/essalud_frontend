export default function TextInput({ icon, error, className = '', ...props }) {
  return (
    <div className={`input-group ${error ? 'input-group--error' : ''} ${className}`}>
      {icon && <span className="input-group__icon">{icon}</span>}
      <input className="input-group__field" {...props} />
      {error && <span className="input-group__error">{error}</span>}
    </div>
  );
}
