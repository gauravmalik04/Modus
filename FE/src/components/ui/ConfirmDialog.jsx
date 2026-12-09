import Button from './Button.jsx';
import Modal from './Modal.jsx';

/** Replaces window.confirm(). `error` shows a failure from the confirmed action. */
export default function ConfirmDialog({
  open,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  busy = false,
  error = null,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal open={open} title={title} onClose={busy ? undefined : onCancel}>
      {message && <p className="mb-4 text-sm leading-relaxed text-on-surface-variant">{message}</p>}
      {error && (
        <p role="alert" className="mb-4 rounded-lg border border-error/40 bg-error-container px-3 py-2 text-sm text-on-error-container">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={onCancel} disabled={busy} data-autofocus>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} loading={busy}>
          {busy ? 'Working' : confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
