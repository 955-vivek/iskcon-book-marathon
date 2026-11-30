import { useEffect, useRef, useState } from 'react';
import { siteConfig } from '../config/siteConfig.js';
import styles from './ScreenshotUpload.module.css';

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ScreenshotUpload({ file, error, onChange, disabled }) {
  const inputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState('');

  // Create a temporary preview and clean it up afterwards.
  useEffect(() => {
    if (!file) {
      setPreviewUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleSelect(event) {
    const selected = event.target.files?.[0] || null;
    onChange(selected);
  }

  function handleRemove() {
    if (inputRef.current) inputRef.current.value = '';
    onChange(null);
  }

  return (
    <div>
      <label
        className={`${styles.drop} ${error ? styles.dropError : ''} ${
          disabled ? styles.dropDisabled : ''
        }`}
      >
        <input
          ref={inputRef}
          id="field-screenshot"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className={styles.input}
          onChange={handleSelect}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby="screenshot-help"
        />
        <span className={styles.icon} aria-hidden="true">
          &#8679;
        </span>
        <span className={styles.title}>
          {file ? 'Choose a different image' : 'Choose payment screenshot'}
        </span>
        <span id="screenshot-help" className={styles.help}>
          JPG, PNG or WebP, up to {siteConfig.form.maxScreenshotMB} MB
        </span>
      </label>

      {file && previewUrl && (
        <div className={styles.preview}>
          <img src={previewUrl} alt="Preview of your payment screenshot" />
          <div className={styles.meta}>
            <p className={styles.name}>{file.name}</p>
            <p className={styles.size}>{formatSize(file.size)}</p>
            <button
              type="button"
              className={styles.remove}
              onClick={handleRemove}
              disabled={disabled}
            >
              Remove
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}