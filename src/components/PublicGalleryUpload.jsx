import { useEffect, useRef, useState } from 'react';
import { submitPublicGalleryPhoto } from '../services/galleryService.js';
import { validateOptionalImage } from '../utils/validation.js';
import styles from './PublicGalleryUpload.module.css';

export default function PublicGalleryUpload({ onClose }) {
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [distributionDate, setDistributionDate] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState('');
  const [submittedCount, setSubmittedCount] = useState(0);

  useEffect(() => {
    if (files.length === 0) {
      setPreviews([]);
      return undefined;
    }
    const urls = files.map((f) => ({
      name: f.name,
      url: URL.createObjectURL(f),
    }));
    setPreviews(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u.url));
  }, [files]);

  function handleFileChange(event) {
    const chosen = Array.from(event.target.files || []);
    if (chosen.length === 0) return;

    const valid = [];
    for (const f of chosen) {
      const msg = validateOptionalImage(f, 10);
      if (msg) {
        setError(`${f.name}: ${msg}`);
        event.target.value = '';
        return;
      }
      valid.push(f);
    }

    setError('');
    setFiles((prev) => [...prev, ...valid]);
    event.target.value = '';
  }

  function removeFile(index) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (files.length === 0) {
      setError('Please select one or more photos to upload.');
      return;
    }
    setError('');
    setSubmitting(true);
    let uploaded = 0;

    try {
      for (let i = 0; i < files.length; i += 1) {
        setProgress(`Uploading ${i + 1} of ${files.length}...`);
        await submitPublicGalleryPhoto({
          file: files[i],
          caption,
          location,
          distributionDate,
        });
        uploaded += 1;
      }
      setSubmittedCount(uploaded);
      setFiles([]);
      setCaption('');
      setLocation('');
      setDistributionDate('');
      if (inputRef.current) inputRef.current.value = '';
    } catch (err) {
      setError(err?.message || 'Could not upload photos. Please try again.');
    } finally {
      setSubmitting(false);
      setProgress('');
    }
  }

  if (submittedCount > 0) {
    return (
      <div className={styles.panel} role="status">
        <p className={styles.successTitle}>Thank you for sharing!</p>
        <p className={styles.successText}>
          {submittedCount}{' '}
          {submittedCount === 1 ? 'photo has' : 'photos have'} been received and
          will appear in the public gallery once reviewed and approved by an
          admin.
        </p>
        <div className={styles.successActions}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setSubmittedCount(0)}
          >
            Upload More Photos
          </button>
          {onClose && (
            <button type="button" className={styles.closeLink} onClick={onClose}>
              Close
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form className={styles.panel} onSubmit={handleSubmit} noValidate>
      <div className={styles.panelHeader}>
        <div>
          <h3 className={styles.panelTitle}>Share Distribution Photos</h3>
          <p className={styles.panelSubtitle}>
            Select one or multiple photos. Submitted photos are reviewed by our
            team before appearing publicly.
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close upload form"
          >
            &times;
          </button>
        )}
      </div>

      <div className={styles.formGrid}>
        <div className={styles.fileCol}>
          <input
            ref={inputRef}
            id="public-gallery-file"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            className={styles.hiddenInput}
            onChange={handleFileChange}
            disabled={submitting}
          />

          <button
            type="button"
            className={styles.pickBtn}
            onClick={() => inputRef.current?.click()}
            disabled={submitting}
          >
            <span>
              {files.length > 0
                ? `${files.length} ${files.length === 1 ? 'photo' : 'photos'} selected — Add More`
                : 'Choose Photos'}
            </span>
            <small>JPG, PNG or WEBP (up to 10 MB each)</small>
          </button>

          {previews.length > 0 && (
            <div className={styles.previewGrid}>
              {previews.map((item, idx) => (
                <div key={`${item.name}-${idx}`} className={styles.previewThumb}>
                  <img src={item.url} alt={item.name} />
                  <button
                    type="button"
                    className={styles.removeChip}
                    onClick={() => removeFile(idx)}
                    disabled={submitting}
                    aria-label={`Remove ${item.name}`}
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={styles.fieldsCol}>
          <label className={styles.label}>
            Caption <span className={styles.opt}>(optional)</span>
            <input
              type="text"
              maxLength={300}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="e.g. Gita distribution at college campus"
              className={styles.input}
              disabled={submitting}
            />
          </label>

          <div className={styles.twoCol}>
            <label className={styles.label}>
              Location <span className={styles.opt}>(optional)</span>
              <input
                type="text"
                maxLength={120}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Delhi"
                className={styles.input}
                disabled={submitting}
              />
            </label>

            <label className={styles.label}>
              Distribution Date <span className={styles.opt}>(optional)</span>
              <input
                type="date"
                value={distributionDate}
                onChange={(e) => setDistributionDate(e.target.value)}
                className={styles.input}
                disabled={submitting}
              />
            </label>
          </div>
        </div>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <div className={styles.footer}>
        <button
          type="submit"
          className={`btn btn-primary ${styles.submitBtn}`}
          disabled={submitting}
        >
          {submitting
            ? progress || 'Uploading...'
            : files.length > 1
              ? `Submit ${files.length} Photos for Approval`
              : 'Submit Photo for Approval'}
        </button>
      </div>
    </form>
  );
}
