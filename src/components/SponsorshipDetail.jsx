import { useEffect, useRef, useState } from 'react';
import {
  SPONSORSHIP_STATUSES,
  getScreenshotUrl,
  updateSponsorship,
} from '../services/adminService.js';
import Loader from './Loader.jsx';
import styles from './SponsorshipDetail.module.css';

const STATUS_LABELS = {
  pending: 'Pending',
  verified: 'Verified',
  rejected: 'Rejected',
};

const MAX_NOTE = 1000;

function formatMoney(value) {
  return Number(value).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
  });
}

function formatDateTime(value) {
  return new Date(value).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

// Rendered with key={item.id}, so its state resets for each submission.
export default function SponsorshipDetail({ item, relatedCount, onClose, onSaved }) {
  const closeRef = useRef(null);

  const [status, setStatus] = useState(item.status);
  const [note, setNote] = useState(item.admin_note || '');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saved, setSaved] = useState(false);

  const [shot, setShot] = useState({ state: 'loading', url: '' }); // loading | ready | error
  const [shotKey, setShotKey] = useState(0);

  const changed =
    status !== item.status || note.trim() !== (item.admin_note || '').trim();

  // Lock page scrolling while the panel is open.
  useEffect(() => {
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = original;
    };
  }, []);

  // Escape closes the panel.
  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Ask for a short-lived private link to the screenshot.
  useEffect(() => {
    let cancelled = false;
    setShot({ state: 'loading', url: '' });

    getScreenshotUrl(item.payment_screenshot_path)
      .then((url) => {
        if (!cancelled) setShot({ state: 'ready', url });
      })
      .catch((error) => {
        console.error('Screenshot link failed:', error);
        if (!cancelled) setShot({ state: 'error', url: '' });
      });

    return () => {
      cancelled = true;
    };
  }, [item.payment_screenshot_path, shotKey]);

  async function handleSave() {
    setSaving(true);
    setSaveError('');
    setSaved(false);
    try {
      const updated = await updateSponsorship(item.id, { status, adminNote: note });
      onSaved(updated);
      setSaved(true);
    } catch (error) {
      console.error('Saving status failed:', error);
      setSaveError(error.message || 'Could not save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  function handleBackdrop(event) {
    if (event.target === event.currentTarget) onClose();
  }

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={`Review sponsorship from ${item.full_name}`}
      onClick={handleBackdrop}
    >
      <div className={styles.panel}>
        <div className={styles.top}>
          <div>
            <h2 className={styles.name}>{item.full_name}</h2>
            <p className={styles.submitted}>
              Submitted {formatDateTime(item.created_at)}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        <div className={styles.columns}>
          {/* Left: donor details */}
          <section>
            <h3 className={styles.heading}>Donor details</h3>
            <dl className={styles.details}>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${item.email}`}>{item.email}</a>
                </dd>
              </div>
              <div>
                <dt>Phone / WhatsApp</dt>
                <dd>
                  <a href={`tel:${item.phone}`}>{item.phone}</a>
                </dd>
              </div>
              <div>
                <dt>City</dt>
                <dd>{item.city}</dd>
              </div>
              <div>
                <dt>Gitas sponsored</dt>
                <dd>{item.books_quantity}</dd>
              </div>
              <div>
                <dt>Amount claimed</dt>
                <dd>{formatMoney(item.contribution_amount)}</dd>
              </div>
              <div>
                <dt>Message</dt>
                <dd>{item.message ? item.message : <em>No message</em>}</dd>
              </div>
            </dl>

            {relatedCount > 0 && (
              <p className={styles.hint} role="note">
                {relatedCount} other submission{relatedCount === 1 ? '' : 's'} use
                the same phone number. Check they are not duplicates.
              </p>
            )}
          </section>

          {/* Right: private screenshot */}
          <section>
            <h3 className={styles.heading}>Payment screenshot</h3>
            <div className={styles.shotBox}>
              {shot.state === 'loading' && <Loader label="Loading screenshot..." />}

              {shot.state === 'error' && (
                <div className={styles.shotError}>
                  <p>The screenshot could not be loaded.</p>
                  <button
                    type="button"
                    className={styles.linkButton}
                    onClick={() => setShotKey((key) => key + 1)}
                  >
                    Try again
                  </button>
                </div>
              )}

              {shot.state === 'ready' && (
                <>
                  <a href={shot.url} target="_blank" rel="noopener noreferrer">
                    <img
                      src={shot.url}
                      alt={`Payment screenshot from ${item.full_name}`}
                      className={styles.shot}
                    />
                  </a>
                  <p className={styles.shotNote}>
                    Private link, expires in 5 minutes.{' '}
                    <button
                      type="button"
                      className={styles.linkButton}
                      onClick={() => setShotKey((key) => key + 1)}
                    >
                      Refresh link
                    </button>
                  </p>
                </>
              )}
            </div>
          </section>
        </div>

        {/* Verification controls */}
        <section className={styles.review}>
          <h3 className={styles.heading}>Verification</h3>
          <p className={styles.checklist}>
            Before marking Verified, match the amount, date and transaction ID
            against your own UPI app or bank statement. A screenshot alone is not
            proof of payment.
          </p>

          <div className={styles.statusRow} role="radiogroup" aria-label="Status">
            {SPONSORSHIP_STATUSES.map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={status === value}
                className={`${styles.statusButton} ${styles[value]} ${
                  status === value ? styles.selected : ''
                }`}
                onClick={() => {
                  setStatus(value);
                  setSaved(false);
                }}
                disabled={saving}
              >
                {STATUS_LABELS[value]}
              </button>
            ))}
          </div>

          <label htmlFor="admin-note" className={styles.noteLabel}>
            Internal note <span>(only admins can see this)</span>
          </label>
          <textarea
            id="admin-note"
            rows="3"
            className={styles.note}
            value={note}
            maxLength={MAX_NOTE}
            onChange={(event) => {
              setNote(event.target.value);
              setSaved(false);
            }}
            disabled={saving}
          />
          <p className={styles.count}>
            {note.length}/{MAX_NOTE}
          </p>

          {saveError && (
            <p className={styles.error} role="alert">
              {saveError}
            </p>
          )}
          {saved && !changed && (
            <p className={styles.success} role="status">
              Saved.
            </p>
          )}

          <div className={styles.actions}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSave}
              disabled={saving || !changed}
            >
              {saving ? 'Saving...' : 'Save changes'}
            </button>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Close
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}