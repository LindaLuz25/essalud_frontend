import { ChevronDown } from 'lucide-react';

// Lista desplegable con el mismo estilo que TextInput.
// options: [{ value, label }]
export default function SelectInput({ icon: Icon, options, placeholder, className = '', ...props }) {
  return (
    <div className={`field ${className}`}>
      <div className="input-group input-group--select">
        {Icon && (
          <span className="input-group__icon" aria-hidden="true">
            <Icon size={18} />
          </span>
        )}
        <select className="input-group__field" {...props}>
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown size={18} className="input-group__chevron" aria-hidden="true" />
      </div>
    </div>
  );
}
