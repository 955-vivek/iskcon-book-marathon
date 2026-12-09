import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { fetchAllGallery, markGallerySeen } from '../services/adminService.js';
import Loader from '../components/Loader.jsx';
import GalleryUploadForm from '../components/GalleryUploadForm.jsx';
import AdminGalleryItem from '../components/AdminGalleryItem.jsx';
import styles from './AdminGallery.module.css';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'published', label: 'Published' },
  { key: 'hidden', label: 'Hidden' },
];

export default function AdminGallery() {
  const { refreshUnreadGalleryCount } = useOutletContext() || {};
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [filter, setFilter] = useState('all');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    const fetchStartedAt = new Date().toISOString();

    fetchAllGallery()
      .then((rows) => {
        if (cancelled) return;
        setItems(rows);
        setStatus('ready');

        const seenAt = rows[0]?.created_at || fetchStartedAt;
        markGallerySeen(seenAt)
          .then(() => {
            if (!cancelled) refreshUnreadGalleryCount?.();
          })
          .catch(() => {});
      })
      .catch((error) => {
        console.error('Loading gallery failed:', error);
        if (!cancelled) setStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey, refreshUnreadGalleryCount]);

  const counts = useMemo(() => {
    const published = items.filter((item) => item.published).length;
    return { all: items.length, published, hidden: items.length - published };
  }, [items]);

  const visibleItems = useMemo(() => {
    if (filter === 'published') return items.filter((item) => item.published);
    if (filter === 'hidden') return items.filter((item) => !item.published);
    return items;
  }, [items, filter]);

  function handleUploaded(rowOrRows) {
    const added = Array.isArray(rowOrRows) ? rowOrRows : [rowOrRows];
    setItems((current) => [...added, ...current]);
    const latestCreatedAt = added[0]?.created_at;
    if (latestCreatedAt) {
      markGallerySeen(latestCreatedAt)
        .then(() => refreshUnreadGalleryCount?.())
        .catch(() => {});
    }
  }

  function handleChanged(updated) {
    setItems((current) => current.map((item) => (item.id === updated.id ? updated : item)));
  }

  function handleDeleted(id) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  return (
    <div>
      <h1 className={styles.title}>Gallery</h1>
      <p className={styles.intro}>
        Upload distribution photographs and choose which ones appear on the public
        website. Only published photos are shown to visitors.
      </p>

      <GalleryUploadForm onUploaded={handleUploaded} />

      {status === 'loading' && <Loader label="Loading photographs..." />}

      {status === 'error' && (
        <div className={styles.errorBox} role="alert">
          <p>We could not load the photographs.</p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            Try again
          </button>
        </div>
      )}

      {status === 'ready' && (
        <>
          <div className={styles.tabs} role="tablist" aria-label="Filter photographs">
            {FILTERS.map((entry) => (
              <button
                key={entry.key}
                type="button"
                role="tab"
                aria-selected={filter === entry.key}
                className={`${styles.tab} ${filter === entry.key ? styles.tabActive : ''}`}
                onClick={() => setFilter(entry.key)}
              >
                {entry.label} <span>{counts[entry.key]}</span>
              </button>
            ))}
          </div>

          {items.length === 0 && (
            <div className="placeholder-box">
              No photographs yet. Upload the first one above.
            </div>
          )}

          {items.length > 0 && visibleItems.length === 0 && (
            <div className="placeholder-box">No photographs in this filter.</div>
          )}

          {visibleItems.length > 0 && (
            <div className={styles.grid}>
              {visibleItems.map((item) => (
                <AdminGalleryItem
                  key={item.id}
                  item={item}
                  onChanged={handleChanged}
                  onDeleted={handleDeleted}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}