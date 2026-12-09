import { useEffect, useRef, useState } from 'react';
import {
  SPONSORSHIP_STATUSES,
  getScreenshotUrl,
  getSponsorPinStatus,
  sendVerificationEmail,
  setSponsorMessagePublic,
  setSponsorPinned,
  updateSponsorship,
  updateSponsorshipDetails,
} from '../services/adminService.js';
import { cleanPhone } from '../utils/validation.js';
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
export default function SponsorshipDetail({
  item,
  relatedCount,
  pinnedCount = 0,
  onClose,
  onSaved,
}) {
  const closeRef = useRef(null);

  const [status, setStatus] = useState(item.status);
  const [note, setNote] = useState(item.admin_note || '');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saved, setSaved] = useState(false);

  const [emailInfo, setEmailInfo] = useState({
    status: item.email_status || 'not_sent',
    sentAt: item.email_sent_at || null,
    error: item.email_error || '',
  });
  const [sendingEmail, setSendingEmail] = useState(false);

  const [shot, setShot] = useState({ state: 'loading', url: '' }); // loading | ready | error
  const [shotKey, setShotKey] = useState(0);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({
    fullName: item.full_name || '',
    email: item.email || '',
    phone: item.phone || '',
    city: item.city || '',
    booksQuantity: String(item.books_quantity ?? ''),
    contributionAmount: String(item.contribution_amount ?? ''),
    message: item.message || '',
    messagePublic: Boolean(item.message_public),
  });
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState('');
  const [editSaved, setEditSaved] = useState(false);
  const [pinSaving, setPinSaving] = useState(false);
  const [pinError, setPinError] = useState('');
  const [pinSuccess, setPinSuccess] = useState('');
  const [isPinned, setIsPinned] = useState(Boolean(item.is_pinned));
  const [msgVisSaving, setMsgVisSaving] = useState(false);
  const [msgVisError, setMsgVisError] = useState('');

  const isMessagePublic = Boolean(item.message_public);
  const canPin = isPinned || (item.status === 'verified' && pinnedCount < 3);

  // Keep pin status synced with the live database record when the modal opens.
  useEffect(() => {
    let cancelled = false;
    setIsPinned(Boolean(item.is_pinned));
    getSponsorPinStatus(item.id)
      .then((row) => {
        if (!cancelled && row && typeof row.is_pinned === 'boolean') {
          setIsPinned(row.is_pinned);
          if (row.is_pinned !== Boolean(item.is_pinned)) {
            onSaved({
              id: item.id,
              is_pinned: row.is_pinned,
              pinned_at: row.pinned_at ?? null,
            });
          }
        }
      })
      .catch(() => { });

    return () => {
      cancelled = true;
    };
  }, [item.id]);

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

  async function triggerEmail() {
    setSendingEmail(true);
    try {
      const res = await sendVerificationEmail(item.id);
      const nextStatus = res?.email_status || (res?.ok ? 'sent' : 'failed');
      const nextSentAt = res?.email_sent_at || null;
      const nextError = res?.email_error || '';
      setEmailInfo({
        status: nextStatus,
        sentAt: nextSentAt,
        error: nextError,
      });
      onSaved({
        id: item.id,
        email_status: nextStatus,
        email_sent_at: nextSentAt,
        email_error: nextError || null,
      });
    } finally {
      setSendingEmail(false);
    }
  }

  async function handleSave() {
    const transitionedToVerified =
      item.status !== 'verified' && status === 'verified';

    setSaving(true);
    setSaveError('');
    setSaved(false);
    try {
      const updated = await updateSponsorship(item.id, { status, adminNote: note });
      onSaved(updated);
      setSaved(true);

      // Automatically send confirmation email ONLY on transition to verified,
      // and never if already sent. Verification stays saved even if email fails.
      if (transitionedToVerified && emailInfo.status !== 'sent') {
        await triggerEmail();
      }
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

  function startEditing() {
    setDraft({
      fullName: item.full_name || '',
      email: item.email || '',
      phone: item.phone || '',
      city: item.city || '',
      booksQuantity: String(item.books_quantity ?? ''),
      contributionAmount: String(item.contribution_amount ?? ''),
      message: item.message || '',
      messagePublic: Boolean(item.message_public),
    });
    setEditError('');
    setEditSaved(false);
    setEditing(true);
  }

  function cancelEditing() {
    setEditing(false);
    setEditError('');
  }

  function handleDraftChange(event) {
    const { name, value, type, checked } = event.target;
    setDraft((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  async function handleSaveDetails(event) {
    event.preventDefault();
    const name = draft.fullName.trim();
    const email = draft.email.trim().toLowerCase();
    const phone = cleanPhone(draft.phone);
    const city = draft.city.trim();
    const qty = Number(draft.booksQuantity);
    const amount = Number(draft.contributionAmount);
    const msg = draft.message.trim();

    if (name.length < 2 || name.length > 100) {
      setEditError('Full name must be between 2 and 100 characters.');
      return;
    }
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setEditError('Please enter a valid email address.');
      return;
    }
    if (!/^\+?[0-9]{10,15}$/.test(phone)) {
      setEditError('Phone number must be 10 to 15 digits (optional +).');
      return;
    }
    if (city.length < 2 || city.length > 60) {
      setEditError('City must be between 2 and 60 characters.');
      return;
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 10000) {
      setEditError('Gitas sponsored must be a whole number between 1 and 10,000.');
      return;
    }
    if (Number.isNaN(amount) || amount <= 0 || amount > 10000000) {
      setEditError('Amount claimed must be greater than 0 and up to 1,00,00,000.');
      return;
    }
    if (msg.length > 500) {
      setEditError('Message must be 500 characters or fewer.');
      return;
    }

    setEditSaving(true);
    setEditError('');
    try {
      const updated = await updateSponsorshipDetails(item.id, {
        fullName: name,
        email,
        phone,
        city,
        booksQuantity: qty,
        contributionAmount: amount,
        message: msg,
        messagePublic: draft.messagePublic,
      });
      onSaved(updated);
      setEditing(false);
      setEditSaved(true);
    } catch (error) {
      console.error('Updating sponsorship details failed:', error);
      setEditError(error.message || 'Could not update details. Please try again.');
    } finally {
      setEditSaving(false);
    }
  }

  async function handleTogglePin() {
    if (pinSaving) return;
    const nextPinned = !isPinned;
    setPinSaving(true);
    setPinError('');
    setPinSuccess('');
    try {
      const updated = await setSponsorPinned(item.id, nextPinned);
      setIsPinned(Boolean(updated.is_pinned));
      onSaved(updated);
      setPinSuccess(
        updated.is_pinned
          ? 'Sponsor pinned to the top of the public section.'
          : 'Sponsor unpinned from the top.'
      );
    } catch (error) {
      console.error('Updating sponsor pin failed:', error);
      setPinError(error.message || 'Could not update pin status.');
    } finally {
      setPinSaving(false);
    }
  }

  async function handleToggleMessagePublic() {
    setMsgVisSaving(true);
    setMsgVisError('');
    try {
      const updated = await setSponsorMessagePublic(item.id, !isMessagePublic);
      onSaved(updated);
    } catch (error) {
      console.error('Updating message visibility failed:', error);
      setMsgVisError(
        error.message || 'Could not update message visibility.'
      );
    } finally {
      setMsgVisSaving(false);
    }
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
            <div className={styles.sectionHeader}>
              <h3 className={styles.heading}>Donor details</h3>
              <div className={styles.headerActions}>
                <button
                  type="button"
                  className={`${styles.pinBtn} ${isPinned ? styles.pinBtnActive : ''}`}
                  onClick={handleTogglePin}
                  disabled={pinSaving || !canPin}
                  title={
                    isPinned
                      ? 'Unpin from top of Sponsors section'
                      : item.status !== 'verified'
                        ? 'Verify this sponsorship before pinning'
                        : pinnedCount >= 3
                          ? 'Maximum 3 sponsors can be pinned'
                          : 'Pin sponsor to top of Sponsors section'
                  }
                >
                  {pinSaving
                    ? 'Updating...'
                    : isPinned
                      ? 'Unpin Sponsor'
                      : 'Pin Sponsor'}
                </button>
                {!editing ? (
                  <button
                    type="button"
                    className={styles.editBtn}
                    onClick={startEditing}
                  >
                    Edit details
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.editBtn}
                    onClick={cancelEditing}
                    disabled={editSaving}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>

            {pinError && (
              <p className={styles.editError} role="alert">
                {pinError}
              </p>
            )}

            {pinSuccess && (
              <p className={styles.editSavedNote} role="status">
                {pinSuccess}
              </p>
            )}

            {!isPinned && item.status === 'verified' && pinnedCount >= 3 && (
              <p className={styles.pinNote}>
                3 of 3 sponsor slots are pinned. Unpin one to pin another.
              </p>
            )}

            {isPinned && item.public_display_consent === false && (
              <p className={styles.pinNote}>
                Note: This donor did not opt in to public display, so their card
                is hidden from the public Sponsors section.
              </p>
            )}

            {editSaved && !editing && (
              <p className={styles.editSavedNote} role="status">
                Donor details updated.
              </p>
            )}

            {editing ? (
              <form className={styles.editForm} onSubmit={handleSaveDetails}>
                <label className={styles.editField}>
                  <span>Full name</span>
                  <input
                    name="fullName"
                    type="text"
                    value={draft.fullName}
                    onChange={handleDraftChange}
                    disabled={editSaving}
                    required
                  />
                </label>

                <label className={styles.editField}>
                  <span>Email</span>
                  <input
                    name="email"
                    type="email"
                    value={draft.email}
                    onChange={handleDraftChange}
                    disabled={editSaving}
                    required
                  />
                </label>

                <label className={styles.editField}>
                  <span>Phone / WhatsApp</span>
                  <input
                    name="phone"
                    type="tel"
                    value={draft.phone}
                    onChange={handleDraftChange}
                    disabled={editSaving}
                    required
                  />
                </label>

                <label className={styles.editField}>
                  <span>City</span>
                  <input
                    name="city"
                    type="text"
                    value={draft.city}
                    onChange={handleDraftChange}
                    disabled={editSaving}
                    required
                  />
                </label>

                <div className={styles.editSplit}>
                  <label className={styles.editField}>
                    <span>Gitas sponsored</span>
                    <input
                      name="booksQuantity"
                      type="number"
                      min="1"
                      max="10000"
                      value={draft.booksQuantity}
                      onChange={handleDraftChange}
                      disabled={editSaving}
                      required
                    />
                  </label>

                  <label className={styles.editField}>
                    <span>Amount claimed (₹)</span>
                    <input
                      name="contributionAmount"
                      type="number"
                      min="1"
                      step="0.01"
                      value={draft.contributionAmount}
                      onChange={handleDraftChange}
                      disabled={editSaving}
                      required
                    />
                  </label>
                </div>

                <label className={styles.editField}>
                  <span>Message (optional)</span>
                  <textarea
                    name="message"
                    rows={3}
                    maxLength={500}
                    value={draft.message}
                    onChange={handleDraftChange}
                    disabled={editSaving}
                  />
                </label>

                <div className={styles.visibilityRow}>
                  <label className={styles.visibilityLabel}>
                    <span>Show message publicly</span>
                    <span
                      className={`${styles.visBadge} ${draft.messagePublic ? styles.visPublic : styles.visPrivate
                        }`}
                    >
                      {draft.messagePublic ? 'Public' : 'Private'}
                    </span>
                  </label>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={draft.messagePublic}
                    aria-label="Show message publicly"
                    className={`${styles.switch} ${draft.messagePublic ? styles.switchOn : ''
                      }`}
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        messagePublic: !prev.messagePublic,
                      }))
                    }
                    disabled={editSaving}
                  >
                    <span className={styles.switchThumb} />
                  </button>
                </div>

                {editError && (
                  <p className={styles.editError} role="alert">
                    {editError}
                  </p>
                )}

                <div className={styles.editActions}>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={editSaving}
                  >
                    {editSaving ? 'Saving...' : 'Save details'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={cancelEditing}
                    disabled={editSaving}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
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
                  <div className={styles.messageHeader}>
                    <dt>Message</dt>
                    <div className={styles.visibilityInline}>
                      <span className={styles.visibilityText}>
                        Show message publicly
                      </span>
                      <span
                        className={`${styles.visBadge} ${isMessagePublic ? styles.visPublic : styles.visPrivate
                          }`}
                      >
                        {isMessagePublic ? 'Public' : 'Private'}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isMessagePublic}
                        aria-label="Show message publicly"
                        className={`${styles.switch} ${isMessagePublic ? styles.switchOn : ''
                          }`}
                        onClick={handleToggleMessagePublic}
                        disabled={msgVisSaving}
                      >
                        <span className={styles.switchThumb} />
                      </button>
                    </div>
                  </div>
                  <dd>{item.message ? item.message : <em>No message</em>}</dd>
                  {msgVisError && (
                    <p className={styles.visError} role="alert">
                      {msgVisError}
                    </p>
                  )}
                </div>
              </dl>
            )}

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
                className={`${styles.statusButton} ${styles[value]} ${status === value ? styles.selected : ''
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

          {/* Email notification status */}
          <div className={styles.emailBox}>
            <div className={styles.emailRow}>
              <span className={styles.emailLabel}>Confirmation Email:</span>
              <span
                className={`${styles.emailPill} ${styles[`email_${emailInfo.status}`]
                  }`}
              >
                {emailInfo.status === 'sent'
                  ? 'Sent'
                  : emailInfo.status === 'failed'
                    ? 'Failed'
                    : 'Not sent'}
              </span>
              {emailInfo.status === 'sent' && emailInfo.sentAt && (
                <span className={styles.emailMeta}>
                  on {formatDateTime(emailInfo.sentAt)}
                </span>
              )}
            </div>

            {emailInfo.status === 'failed' && (
              <div className={styles.emailFailedRow}>
                {emailInfo.error && (
                  <p className={styles.emailErrText}>{emailInfo.error}</p>
                )}
                {item.status === 'verified' && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={triggerEmail}
                    disabled={sendingEmail || saving}
                  >
                    {sendingEmail
                      ? 'Sending Confirmation Email...'
                      : 'Resend Confirmation Email'}
                  </button>
                )}
              </div>
            )}
          </div>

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