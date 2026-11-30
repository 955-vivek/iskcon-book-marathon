import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchPublishedGallery } from '../services/galleryService.js';
import Loader from './Loader.jsx';
import GalleryCard from './GalleryCard.jsx';
import Lightbox from './Lightbox.jsx';
import styles from './Gallery.module.css';

export default function Gallery({ limit = null }) {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const visibleItems = limit ? items.slice(0, limit) : items;
  const hasMore = Boolean(limit && items.length > limit);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');

    fetchPublishedGallery()
      .then((rows) => {
        if (cancelled) return;
        setItems(rows);
        setStatus('ready');
      })
      .catch((error) => {
        if (cancelled) return;
        setErrorMessage(error.message);
        setStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const closeLightbox = useCallback(() => setSelectedIndex(null), []);

  return (
    <div>
      <div className="section-heading">
        <span className="eyebrow">Distribution Gallery</span>
        <h2>Moments from the distribution</h2>
        <p>
          Photographs shared by the organizing team. Select any photo to view it
          larger.
        </p>
      </div>

      {status === 'loading' && <Loader label="Loading photographs..." />}

      {status === 'error' && (
        <div className={styles.message} role="alert">
          <p>{errorMessage}</p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            Try again
          </button>
        </div>
      )}

      {status === 'ready' && items.length === 0 && (
        <div className={styles.empty}>
          <span className={styles.emptyIcon} aria-hidden="true">
            &#10048;
          </span>
          <h3>Photographs will appear here</h3>
          <p>
            No distribution photographs have been published yet. Please check
            back soon.
          </p>
        </div>
      )}

      {status === 'ready' && items.length > 0 && (
        <>
          <div className={styles.grid}>
            {visibleItems.map((item, index) => (
              <GalleryCard
                key={item.id}
                item={item}
                onOpen={() => setSelectedIndex(index)}
              />
            ))}
          </div>

          {hasMore && (
            <div className={styles.actions}>
              <Link to="/gallery" className="btn btn-outline">
                View More
              </Link>
            </div>
          )}
        </>
      )}

      {selectedIndex !== null && visibleItems[selectedIndex] && (
        <Lightbox
          items={visibleItems}
          index={selectedIndex}
          onClose={closeLightbox}
          onChange={setSelectedIndex}
        />
      )}
    </div>
  );
}