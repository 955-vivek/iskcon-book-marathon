import { useEffect, useRef, useState } from 'react';
import { siteConfig } from '../config/siteConfig.js';
import styles from './VerseSection.module.css';

// Reveals the verse card with a gentle fade-up when it scrolls into view.
// Falls back to immediate visibility if IntersectionObserver is missing or
// the user prefers reduced motion.
function shouldShowImmediately() {
  if (typeof window === 'undefined') return true;
  if (typeof IntersectionObserver === 'undefined') return true;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export default function VerseSection({ inline = false }) {
  const { verse } = siteConfig;
  const cardRef = useRef(null);
  const [visible, setVisible] = useState(() => inline || shouldShowImmediately());

  useEffect(() => {
    if (visible) return;
    const node = cardRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  const card = (
    <figure
      ref={cardRef}
      className={`${styles.card} ${inline ? styles.cardInline : ''} ${
        visible ? styles.cardVisible : styles.cardHidden
      }`}
    >
      <figcaption className={styles.reference}>{verse.reference}</figcaption>

      <blockquote className={styles.blockquote}>
        <div className={styles.sanskrit} lang="sa">
          {verse.sanskrit.map((line, index) => (
            <p key={index} className={styles.sanskritLine}>
              {line}
            </p>
          ))}
        </div>

        <div className={styles.transliteration}>
          {verse.transliteration.map((line, index) => (
            <p key={index} className={styles.translitLine}>
              {line}
            </p>
          ))}
        </div>

        <div className={styles.divider} aria-hidden="true" />

        <p className={styles.translationLabel}>Translation</p>
        <p className={styles.translation}>{verse.translation}</p>
      </blockquote>
    </figure>
  );

  if (inline) {
    return card;
  }

  return (
    <section id="verse" className="section">
      <div className="container">{card}</div>
    </section>
  );
}
