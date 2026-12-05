import { useEffect, useRef, useState } from 'react';
import { siteConfig } from '../config/siteConfig.js';
import { validateOptionalImage } from '../utils/validation.js';
import styles from './SponsorPhotoUpload.module.css';

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function UploadCloudIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

export default function SponsorPhotoUpload({
  file,
  error,
  onChange,
  disabled,
}) {
  const inputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [localError, setLocalError] = useState('');

  const maxMB = siteConfig.form.maxScreenshotMB;
  const activeError = error || localError;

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
    if (!selected) return;

    const validationMsg = validateOptionalImage(selected, maxMB);
    if (validationMsg) {
      setLocalError(validationMsg);
      if (inputRef.current) inputRef.current.value = '';
      onChange(null, validationMsg);
      return;
    }

    setLocalError('');
    onChange(selected, '');
  }

  function handleRemove() {
    setLocalError('');
    if (inputRef.current) inputRef.current.value = '';
    onChange(null, '');
  }

  function openPicker() {
    if (!disabled) {
      inputRef.current?.click();
    }
  }

  return (
    <div className={styles.wrap}>
      <input
        ref={inputRef}
        id="field-sponsor-photo"
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        className={styles.hiddenInput}
        onChange={handleSelect}
        disabled={disabled}
        aria-invalid={Boolean(activeError)}
        aria-describedby="sponsor-photo-help"
      />

      {!file ? (
        <div
          className={`${styles.dropZone} ${
            activeError ? styles.dropZoneError : ''
          } ${disabled ? styles.disabled : ''}`}
        >
          <span className={styles.icon}>
            <UploadCloudIcon />
          </span>
          <p className={styles.title}>Upload your photo</p>
          <p id="sponsor-photo-help" className={styles.help}>
            JPG, JPEG, PNG or WEBP (Maximum {maxMB} MB)
          </p>
          <button
            type="button"
            className={styles.chooseBtn}
            onClick={openPicker}
            disabled={disabled}
          >
            Choose Photo
          </button>
        </div>
      ) : (
        <div className={styles.previewCard}>
          {previewUrl && (
            <img
              src={previewUrl}
              alt="Preview of your uploaded photo"
              className={styles.previewImg}
            />
          )}
          <div className={styles.meta}>
            <p className={styles.fileName}>{file.name}</p>
            <p className={styles.fileSize}>{formatSize(file.size)}</p>
            <div className={styles.actions}>
              <button
                type="button"
                className={styles.changeBtn}
                onClick={openPicker}
                disabled={disabled}
              >
                Change Photo
              </button>
              <button
                type="button"
                className={styles.removeBtn}
                onClick={handleRemove}
                disabled={disabled}
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {activeError && (
        <p className={styles.error} role="alert">
          {activeError}
        </p>
      )}
    </div>
  );
}
