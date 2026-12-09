import { useState } from 'react';
import Alert from '../../components/ui/Alert.jsx';
import Button from '../../components/ui/Button.jsx';
import Field from '../../components/ui/Field.jsx';
import Modal from '../../components/ui/Modal.jsx';

/**
 * "Name Your Playlist" dialog. Mount it only while open (its name field starts
 * from `defaultName`). onSave(name) rejects with an Error whose message is shown
 * in the dialog.
 */
export default function ExportModal({ defaultName, onSave, onClose }) {
  const [name, setName] = useState(defaultName);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  async function save(e) {
    e?.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter a playlist name.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(trimmed);
    } catch (err) {
      setError(err.message || 'Failed to save playlist.');
      setSaving(false);
    }
  }

  return (
    <Modal open title="Name Your Playlist" onClose={saving ? undefined : onClose}>
      <form onSubmit={save} className="flex flex-col gap-4" noValidate>
        <p className="text-sm text-on-surface-variant">Give your sequenced playlist a name before saving it to your library.</p>
        <Field
          aria-label="Playlist name"
          placeholder="e.g. Late Night Vibes"
          maxLength={60}
          value={name}
          onChange={(e) => setName(e.target.value)}
          data-autofocus
          onFocus={(e) => e.target.select()}
        />
        {error && <Alert>{error}</Alert>}
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" icon="playlist_add" loading={saving}>
            {saving ? 'Saving' : 'Save to Library'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
