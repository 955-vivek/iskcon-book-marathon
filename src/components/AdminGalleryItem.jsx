import { useState } from 'react';
import {
  GALLERY_LIMITS,
  deleteGalleryPhoto,
  updateGalleryPhoto,
} from '../services/adminService.js';
import { getGalleryImageUrl } from '../services/galleryService.js';
import { formatDate } from '../utils/formatDate.js';
import styles from './AdminGalleryItem.module.css';

export default function AdminGalleryItem({ item, onChanged, onDeleted }) {
  const [editing, setEditing] = useState(false);
  const [caption, setCaption] = useState(item.caption || '');
  const [location, setLocation] = useState(item.location || '');
  const [date, setDate] = useState(item.distribution_date || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const dateText = formatDate(item.distribution_date);

  async function run(action) {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (actionError) {
      console.error('Gallery action failed:', actionError);
      setError(actionError.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function togglePublished() {
    return run(async () => {
      const updated = await updateGalleryPhoto(item.id, { published: !item.published });
      onChanged(updated);
    });
  }

  function saveEdits() {
    return run(async () => {
      const updated = await updateGalleryPhoto(item.id, {
        caption,
        location,
        distributionDate: date,
      });
      onChanged(updated);
      setEditing(false);
    });
  }

  function cancelEdit() {
    setCaption(item.caption || '');
    setLocation(item.location || '');
    setDate(item.distribution_date || '');
    setError('');
    setEditing(false);
  }

  function confirmDelete() {
    return run(async () => {
      await deleteGalleryPhoto(item.id, item.image_path);
      onDeleted(item.id);
    });
  }

  return (
    <article className={`card ${styles.card}`}>
      <div className={styles.imageBox}>
        {imageFailed ? (
          <span className={styles.broken}>Image unavailable</span>
        ) : (
          <img
            src={getGalleryImageUrl(item.image_path)}
            alt={item.caption || 'Gallery photograph'}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        )}
        <span
          className={`${styles.badge} ${item.published ? styles.published : styles.hidden}`}
        >
          {item.published ? 'Published' : 'Hidden'}
        </span>
      </div>

      <div className={styles.body}>
        {editing ? (
          <div>
            <div className={styles.field}>
              <label htmlFor={`caption-${item.id}`}>Caption</label>
              <input
                id={`caption-${item.id}`}
                type="text"
                value={caption}
                maxLength={GALLERY_LIMITS.maxCaption}
                onChange={(event) => setCaption(event.target.value)}
                disabled={busy}
              />
            </div>
            <div className={styles.field}>
              <label htmlFor={`location-${item.id}`}>Location</label>
              <input
                id={`location-${item.id}`}
                type="text"
                value={location}
                maxLength={GALLERY_LIMITS.maxLocation}
                onChange={(event) => setLocation(event.target.value)}
                disabled={busy}
              />
            </div>
            <div className={styles.field}>
              <label htmlFor={`date-${item.id}`}>Distribution date</label>
              <input
                id={`date-${item.id}`}
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                disabled={busy}
              />
            </div>

            <div className={styles.buttons}>
              <button
                type="button"
                className={styles.primary}
                onClick={saveEdits}
                disabled={busy}
              >
                {busy ? 'Saving...' : 'Save'}
              </button>
              <button
                type="button"
                className={styles.secondary}
                onClick={cancelEdit}
                disabled={busy}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className={item.caption ? styles.caption : styles.noCaption}>
              {item.caption || 'No caption'}
            </p>
            <p className={styles.meta}>
              {[item.location, dateText].filter(Boolean).join(' \u00B7 ') ||
                'No location or date'}
            </p>

            {confirmingDelete ? (
              <div className={styles.confirm} role="alert">
                <p>Delete this photo permanently? This cannot be undone.</p>
                <div className={styles.buttons}>
                  <button
                    type="button"
                    className={styles.danger}
                    onClick={confirmDelete}
                    disabled={busy}
                  >
                    {busy ? 'Deleting...' : 'Yes, delete'}
                  </button>
                  <button
                    type="button"
                    className={styles.secondary}
                    onClick={() => setConfirmingDelete(false)}
                    disabled={busy}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className={styles.buttons}>
                <button
                  type="button"
                  className={styles.primary}
                  onClick={togglePublished}
                  disabled={busy}
                >
                  {item.published ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  className={styles.secondary}
                  onClick={() => setEditing(true)}
                  disabled={busy}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className={styles.dangerOutline}
                  onClick={() => setConfirmingDelete(true)}
                  disabled={busy}
                >
                  Delete
                </button>
              </div>
            )}
          </>
        )}

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
      </div>
    </article>
  );
}