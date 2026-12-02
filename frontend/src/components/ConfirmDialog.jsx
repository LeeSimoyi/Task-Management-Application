import { AlertTriangle } from 'lucide-react';
import Spinner from './Spinner.jsx';

export default function ConfirmDialog({ title, message, confirmLabel = 'Delete', busy, onConfirm, onCancel }) {
  return (
    <div className="modal-backdrop" onMouseDown={onCancel}>
      <div className="modal modal-sm" role="alertdialog" aria-modal="true" onMouseDown={(e) => e.stopPropagation()}>
        <div className="confirm-icon"><AlertTriangle size={24} /></div>
        <h3>{title}</h3>
        <p className="muted">{message}</p>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onCancel} disabled={busy}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={busy}>
            {busy ? <Spinner size={16} /> : null} {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
