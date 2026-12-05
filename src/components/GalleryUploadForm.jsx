import { useEffect, useRef, useState } from 'react';
import { GALLERY_LIMITS, uploadGalleryPhoto } from '../services/adminService.js';
import styles from './GalleryUploadForm.module.css';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_EXTS = ['jpg', 'jpeg', 'png', 'webp'];

function isAllowedImage(file) {
  const ext = file?.name?.split('.').pop()?.toLowerCase() || '';
  if (file?.type && !ALLOWED_TYPES.includes(file.type)) return false;
  if (ext && !ALLOWED_EXTS.includes(ext)) return false;
  return Boolean(file?.type || ext);
}

export default function GalleryUploadForm({ onUploaded }) {
  const inputRef = useRef(null);

  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [published, setPublished] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState('');

  // Temporary previews of the chosen images.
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
    setError('');
    setSuccess('');
    if (chosen.length === 0) return;

    const valid = [];
    for (const f of chosen) {
      if (!isAllowedImage(f)) {
        setError(`"${f.name}" is not a JPG, PNG, or WebP image.`);
        event.target.value = '';
        return;
      }
      if (f.size > GALLERY_LIMITS.maxFileMB * 1024 * 1024) {
        setError(
          `"${f.name}" must be smaller than ${GALLERY_LIMITS.maxFileMB} MB.`
        );
        event.target.value = '';
        return;
      }
      valid.push(f);
    }

    setFiles((prev) => [...prev, ...valid]);
    event.target.value = '';
  }

  function removeFile(index) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function resetForm() {
    setFiles([]);
    setCaption('');
    setLocation('');
    setDate('');
    setPublished(true);
    setProgress('');
    if (inputRef.current) inputRef.current.value = '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (files.length === 0) {
      setError('Please choose one or more photographs first.');
      return;
    }

    setUploading(true);
    const uploadedRows = [];
    try {
      for (let i = 0; i < files.length; i += 1) {
        setProgress(`Uploading ${i + 1} of ${files.length}...`);
        const row = await uploadGalleryPhoto({
          file: files[i],
          caption,
          location,
          distributionDate: date,
          published,
        });
        uploadedRows.push(row);
      }

      onUploaded(uploadedRows);
      const count = uploadedRows.length;
      resetForm();
      setSuccess(
        published
          ? `${count} ${count === 1 ? 'photo' : 'photos'} uploaded and published.`
          : `${count} ${count === 1 ? 'photo' : 'photos'} uploaded as hidden. Publish when ready.`
      );
    } catch (uploadError) {
      if (uploadedRows.length > 0) {
        onUploaded(uploadedRows);
      }
      setError(uploadError.message || 'The upload failed. Please try again.');
    } finally {
      setUploading(false);
      setProgress('');
    }
  }

  return (
    <form className={`card ${styles.form}`} onSubmit={handleSubmit} noValidate>
      <h2 className={styles.title}>Upload photographs</h2>

      <div className={styles.layout}>
        <div>
          <label className={styles.drop}>
            <input
              ref={inputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              className={styles.fileInput}
              onChange={handleFileChange}
              disabled={uploading}
            />
            <span className={styles.dropText}>
              <strong>
                {files.length > 0
                  ? `${files.length} ${files.length === 1 ? 'photo' : 'photos'} selected — add more`
                  : 'Choose one or more photos'}
              </strong>
              JPG, PNG or WebP, up to {GALLERY_LIMITS.maxFileMB} MB each
            </span>
          </label>

          {previews.length > 0 && (
            <div className={styles.previewGrid}>
              {previews.map((item, index) => (
                <div key={`${item.name}-${index}`} className={styles.previewItem}>
                  <img src={item.url} alt={item.name} />
                  <button
                    type="button"
                    className={styles.removeChip}
                    onClick={() => removeFile(index)}
                    disabled={uploading}
                    aria-label={`Remove ${item.name}`}
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={styles.fields}>
          <div className={styles.field}>
            <label htmlFor="gallery-caption">
              Caption <span>(optional, applied to batch)</span>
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
        {uploading
          ? progress || 'Uploading...'
          : files.length > 1
            ? `Upload ${files.length} photos`
            : 'Upload photo'}
      </button>
    </form>
  );
}
