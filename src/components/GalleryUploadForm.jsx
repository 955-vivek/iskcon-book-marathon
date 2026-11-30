
import { useEffect, useRef, useState } from 'react';
import { GALLERY_LIMITS, uploadGalleryPhoto } from '../services/adminService.js';
import styles from './GalleryUploadForm.module.css';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function GalleryUploadForm({ onUploaded }) {
  const inputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [published, setPublished] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploading, setUploading] = useState(false);

  // Temporary preview of the chosen image.
  useEffect(() => {
    if (!file) {
      setPreviewUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleFileChange(event) {
    const chosen = event.target.files?.[0] || null;
    setError('');
    setSuccess('');

    if (chosen && !ALLOWED_TYPES.includes(chosen.type)) {
      setError('Only JPG, PNG or WebP images are allowed.');
      event.target.value = '';
      setFile(null);
      return;
    }
    if (chosen && chosen.size > GALLERY_LIMITS.maxFileMB * 1024 * 1024) {
      setError(`The image must be smaller than ${GALLERY_LIMITS.maxFileMB} MB.`);
      event.target.value = '';
      setFile(null);
      return;
    }
    setFile(chosen);
  }

  function resetForm() {
    setFile(null);
    setCaption('');
    setLocation('');
    setDate('');
    setPublished(true);
    if (inputRef.current) inputRef.current.value = '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!file) {
      setError('Please choose a photograph first.');
      return;
    }

    setUploading(true);
    try {
      const row = await uploadGalleryPhoto({
        file,
        caption,
        location,
        distributionDate: date,
        published,
      });
      onUploaded(row);
      resetForm();
      setSuccess(
        published
          ? 'Photo uploaded and published.'
          : 'Photo uploaded as hidden. Publish it when you are ready.'
      );
    } catch (uploadError) {
      setError(uploadError.message || 'The upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <form className={`card ${styles.form}`} onSubmit={handleSubmit} noValidate>
      <h2 className={styles.title}>Upload a photograph</h2>

      <div className={styles.layout}>
        <div>
          <label className={styles.drop}>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className={styles.fileInput}
              onChange={handleFileChange}
              disabled={uploading}
            />
            {previewUrl ? (
              <img src={previewUrl} alt="Preview of the chosen photograph" />
            ) : (
              <span className={styles.dropText}>
                <strong>Choose a photo</strong>
                JPG, PNG or WebP, up to {GALLERY_LIMITS.maxFileMB} MB
              </span>
            )}
          </label>
          {file && <p className={styles.fileName}>{file.name}</p>}
        </div>

        <div className={styles.fields}>
          <div className={styles.field}>
            <label htmlFor="gallery-caption">
              Caption <span>(optional)</span>
            </label>
            <input
              id="gallery-caption"
              type="text"
              className={styles.input}
              value={caption}
              maxLength={GALLERY_LIMITS.maxCaption}
              onChange={(event) => setCaption(event.target.value)}
              disabled={uploading}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="gallery-location">
              Location <span>(optional)</span>
            </label>
            <input
              id="gallery-location"
              type="text"
              className={styles.input}
              value={location}
              maxLength={GALLERY_LIMITS.maxLocation}
              onChange={(event) => setLocation(event.target.value)}
              disabled={uploading}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="gallery-date">
              Distribution date <span>(optional)</span>
            </label>
            <input
              id="gallery-date"
              type="date"
              className={styles.input}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              disabled={uploading}
            />
          </div>

          <label className={styles.check}>
            <input
              type="checkbox"
              checked={published}
              onChange={(event) => setPublished(event.target.checked)}
              disabled={uploading}
            />
            <span>Publish immediately (visible on the public website)</span>
          </label>
        </div>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className={styles.success} role="status">
          {success}
        </p>
      )}

      <button type="submit" className="btn btn-primary" disabled={uploading}>
        {uploading ? 'Uploading...' : 'Upload photo'}
      </button>
    </form>
  );
}