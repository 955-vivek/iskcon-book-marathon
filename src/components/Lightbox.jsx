import { useCallback, useEffect, useRef, useState } from 'react';
import { formatDate } from '../utils/formatDate.js';
import styles from './Lightbox.module.css';

// Shows one large image. Rendered with key={item.id} so its loading
// state resets whenever the person moves to another photo.
function LightboxImage({ item }) {
  const [state, setState] = useState('loading'); // loading | loaded | error

  return (
    <div className={styles.imageWrap}>
      {state === 'loading' && <span className={styles.spinner} aria-hidden="true" />}
      {state === 'error' ? (
        <p className={styles.imageError}>This image could not be loaded.</p>
      ) : (
        <img
          src={item.imageUrl}
          alt={item.caption || 'Book distribution photograph'}
          className={`${styles.image} ${state === 'loaded' ? styles.imageLoaded : ''}`}
          onLoad={() => setState('loaded')}
          onError={() => setState('error')}
        />
      )}
    </div>
  );
}

export default function Lightbox({ items, index, onClose, onChange }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const touchStartX = useRef(null);

  const total = items.length;
  const item = items[index];
  const dateText = formatDate(item.distributionDate);

  const goPrev = useCallback(() => {
    onChange((index - 1 + total) % total);
  }, [index, total, onChange]);

  const goNext = useCallback(() => {
    onChange((index + 1) % total);
  }, [index, total, onChange]);

  // On open: lock page scrolling and focus the close button.
  // On close: restore scrolling and return focus to the photo that was clicked.
  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = originalOverflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, []);

  // Keyboard: Escape closes, arrows move, Tab stays inside the dialog.
  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowLeft' && total > 1) {
        goPrev();
      } else if (event.key === 'ArrowRight' && total > 1) {
        goNext();
      } else if (event.key === 'Tab' && dialogRef.current) {
        const buttons = dialogRef.current.querySelectorAll('button');
        if (buttons.length === 0) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose, goPrev, goNext, total]);

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget) onClose();
  }

  function handleTouchStart(event) {
    touchStartX.current = event.touches[0].clientX;
  }

  function handleTouchEnd(event) {
    if (touchStartX.current === null || total < 2) return;
    const distance = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(distance) < 50) return;
    if (distance > 0) goPrev();
    else goNext();
  }

  return (
    <div
      ref={dialogRef}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Photo preview"
      onClick={handleBackdropClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <button
        ref={closeRef}
        type="button"
        className={`${styles.control} ${styles.close}`}
        onClick={onClose}
        aria-label="Close preview"
      >
        &times;
      </button>

      {total > 1 && (
        <button
          type="button"
          className={`${styles.control} ${styles.prev}`}
          onClick={goPrev}
          aria-label="Previous photo"
        >
          &#8249;
        </button>
      )}

      <figure className={styles.figure}>
        <LightboxImage key={item.id} item={item} />

        <figcaption className={styles.caption}>
          {item.caption && <p className={styles.text}>{item.caption}</p>}
          {(item.location || dateText) && (
            <p className={styles.meta}>
              {[item.location, dateText].filter(Boolean).join('  \u00B7  ')}
            </p>
          )}
          {total > 1 && (
            <p className={styles.counter}>
              {index + 1} / {total}
            </p>
          )}
        </figcaption>
      </figure>

      {total > 1 && (
        <button
          type="button"
          className={`${styles.control} ${styles.next}`}
          onClick={goNext}
          aria-label="Next photo"
        >
          &#8250;
        </button>
      )}
    </div>
  );
}