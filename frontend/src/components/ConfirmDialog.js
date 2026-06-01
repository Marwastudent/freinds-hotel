export default function ConfirmDialog({ open, title = 'Confirmer', message, confirmLabel = 'Confirmer', onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop-soft" role="presentation">
      <div className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
        <h2 id="confirm-title" className="h5 mb-2">{title}</h2>
        <p className="text-muted mb-4">{message}</p>
        <div className="d-flex justify-content-end gap-2">
          <button className="btn btn-outline-secondary" type="button" onClick={onCancel}>Annuler</button>
          <button className="btn btn-danger" type="button" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
