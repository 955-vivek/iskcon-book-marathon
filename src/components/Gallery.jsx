import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchPublishedGallery } from '../services/galleryService.js';
import Loader from './Loader.jsx';
import GalleryCard from './GalleryCard.jsx';
import Lightbox from './Lightbox.jsx';
import PublicGalleryUpload from './PublicGalleryUpload.jsx';
import styles from './Gallery.module.css';

function formatGroupDate(dateKey) {
  if (!dateKey) return 'Earlier Uploads';
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  if (Number.isNaN(date.getTime())) return dateKey;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
function toLocalDateKey(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function Gallery({ limit = null }) {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [uploadDateFilter, setUploadDateFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('newest'); // newest | oldest
  const [showUploadForm, setShowUploadForm] = useState(false);

  const filteredItems = useMemo(() => {
    let list = items;
    if (uploadDateFilter) {
      list = list.filter(
        (item) => toLocalDateKey(item.createdAt) === uploadDateFilter
      );
    }
    if (sortOrder === 'oldest') {
      list = [...list].reverse();
    }
    return list;
  }, [items, uploadDateFilter, sortOrder]);

  const visibleItems = limit ? filteredItems.slice(0, limit) : filteredItems;
  const hasMore = Boolean(limit && filteredItems.length > limit);

  // Group photos by upload date for the full gallery view (!limit)
  const groupedByDate = useMemo(() => {
    if (limit) return [];
    const groups = [];
    const map = new Map();
    visibleItems.forEach((item, globalIndex) => {
      const key = toLocalDateKey(item.createdAt) || 'unknown';
      if (!map.has(key)) {
        const group = {
          dateKey: key,
          label: formatGroupDate(key === 'unknown' ? '' : key),
          entries: [],
        };
        map.set(key, group);
        groups.push(group);
      }
      map.get(key).entries.push({ item, globalIndex });
    });
    return groups;
  }, [visibleItems, limit]);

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
      <div className={styles.headerRow}>
        <div className="section-heading" style={{ marginBottom: 0 }}>
          <span className="eyebrow">Distribution Gallery</span>
          <h2>Moments from the distribution</h2>
          <p>
            Photographs shared by devotees and the organizing team. Select any
            photo to view it larger.
          </p>
        </div>

        <button
          type="button"
          className={`btn btn-outline ${styles.uploadToggle}`}
          onClick={() => setShowUploadForm((open) => !open)}
        >
          {showUploadForm ? 'Hide Upload Form' : '+ Upload Photo'}
        </button>
      </div>

      {showUploadForm && (
        <PublicGalleryUpload onClose={() => setShowUploadForm(false)} />
      )}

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
          <div className={styles.toolbar}>
            <div className={styles.filterGroup}>
              <label htmlFor="gallery-upload-date" className={styles.filterLabel}>
                Filter by upload date:
              </label>
              <input
                id="gallery-upload-date"
                type="date"
                value={uploadDateFilter}
                onChange={(e) => {
                  setUploadDateFilter(e.target.value);
                  setSelectedIndex(null);
                }}
                className={styles.dateInput}
              />
              {uploadDateFilter && (
                <button
                  type="button"
                  className={styles.clearBtn}
                  onClick={() => setUploadDateFilter('')}
                >
                  Clear
                </button>
              )}
            </div>

            <div className={styles.filterGroup}>
              <label htmlFor="gallery-sort-order" className={styles.filterLabel}>
                Sort:
              </label>
              <select
                id="gallery-sort-order"
                value={sortOrder}
                onChange={(e) => {
                  setSortOrder(e.target.value);
                  setSelectedIndex(null);
                }}
                className={styles.selectInput}
              >
                <option value="newest">Newest Upload First</option>
                <option value="oldest">Oldest Upload First</option>
              </select>
            </div>
          </div>

          {visibleItems.length === 0 ? (
            <div className={styles.empty}>
              <h3>No photos for this upload date</h3>
              <p>Try choosing a different date or clear the filter to view all photos.</p>
              <button
                type="button"
                className="btn btn-outline"
                style={{ marginTop: '1rem' }}
                onClick={() => setUploadDateFilter('')}
              >
                Show All Photos
              </button>
            </div>
          ) : limit ? (
            <div className={styles.grid}>
              {visibleItems.map((item, index) => (
                <GalleryCard
                  key={item.id}
                  item={item}
                  onOpen={() => setSelectedIndex(index)}
                />
              ))}
            </div>
          ) : (
            <div className={styles.dateGroups}>
              {groupedByDate.map((group) => (
                <section key={group.dateKey} className={styles.dateGroup}>
                  <div className={styles.dateHeader}>
                    <h3 className={styles.dateHeading}>{group.label}</h3>
                    <span className={styles.dateRule} aria-hidden="true" />
                    <span className={styles.dateCount}>
                      {group.entries.length}{' '}
                      {group.entries.length === 1 ? 'photo' : 'photos'}
                    </span>
                  </div>
                  <div className={styles.grid}>
                    {group.entries.map(({ item, globalIndex }) => (
                      <GalleryCard
                        key={item.id}
                        item={item}
                        onOpen={() => setSelectedIndex(globalIndex)}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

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
