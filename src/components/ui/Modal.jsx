export default function Modal({ title, onClose, children, tone = 'default' }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={`modal modal--${tone}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h3>{title}</h3>
          <button type="button" className="modal__close" onClick={onClose} aria-label="Cerrar">
            ×
          </button>
        </div>
        <div className="modal__body">{children}</div>
      </div>
    </div>
  );
}
