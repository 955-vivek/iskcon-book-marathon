import { useState } from 'react';
import { formatDate } from '../utils/formatDate.js';
import styles from './GalleryCard.module.css';

export default function GalleryCard({ item, onOpen }) {
  const [imageState, setImageState] = useState('loading'); // loading | loaded | error
  const dateText = formatDate(item.distributionDate);
  const altText = item.caption || 'Book distribution photograph';

  return (
    <figure className={styles.card}>
      <button
        type="button"
        className={styles.imageButton}
        onClick={onOpen}
        aria-label={`Open photo: ${altText}`}
      >
        <span
          className={`${styles.frame} ${imageState === 'loading' ? styles.skeleton : ''}`}
        >
          {imageState === 'error' ? (
            <span className={styles.broken}>Image unavailable</span>
          ) : (
            <img
              src={item.imageUrl}
              alt={altText}
              loading="lazy"
              className={`${styles.image} ${
                imageState === 'loaded' ? styles.imageLoaded : ''
              }`}
              onLoad={() => setImageState('loaded')}
              onError={() => setImageState('error')}
            />
          )}
        </span>
      </button>

      {(item.caption || item.location || dateText) && (
        <figcaption className={styles.caption}>
          {item.caption && <p className={styles.text}>{item.caption}</p>}
          {(item.location || dateText) && (
            <p className={styles.meta}>
              {item.location && <span>{item.location}</span>}
              {item.location && dateText && (
                <span className={styles.dot} aria-hidden="true">
                  &middot;
                </span>
              )}
              {dateText && <span>{dateText}</span>}
            </p>
          )}
        </figcaption>
      )}
    </figure>
  );
}