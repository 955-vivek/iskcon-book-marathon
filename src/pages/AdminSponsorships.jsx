import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchSponsorships } from '../services/adminService.js';
import Loader from '../components/Loader.jsx';
import SponsorshipDetail from '../components/SponsorshipDetail.jsx';
import styles from './AdminSponsorships.module.css';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'verified', label: 'Verified' },
  { key: 'rejected', label: 'Rejected' },
];

const EMAIL_STATUS_LABELS = {
  not_sent: 'Email: Not sent',
  sent: 'Email: Sent',
  failed: 'Email: Failed',
};

function formatMoney(value) {
  return Number(value).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
  });
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function AdminSponsorships() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = searchParams.get('status');
  const validInitialStatus = FILTERS.some((f) => f.key === initialStatus)
    ? initialStatus
    : 'all';
  const reviewParam = searchParams.get('review');

  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [filter, setFilter] = useState(validInitialStatus);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(reviewParam || null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const nextStatus = searchParams.get('status');
    if (nextStatus && FILTERS.some((f) => f.key === nextStatus)) {
      setFilter(nextStatus);
    }
    const nextReview = searchParams.get('review');
    if (nextReview) {
      setSelectedId(nextReview);
    }
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');

    fetchSponsorships()
      .then((data) => {
        if (cancelled) return;
        setRows(data);
        setStatus('ready');
      })
      .catch((error) => {
        console.error('Loading sponsorships failed:', error);
        if (!cancelled) setStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // Number of submissions per status, for the tab labels.
  const counts = useMemo(() => {
    const result = { all: rows.length, pending: 0, verified: 0, rejected: 0 };
    rows.forEach((row) => {
      if (result[row.status] !== undefined) result[row.status] += 1;
    });
    return result;
  }, [rows]);

  const visibleRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (filter !== 'all' && row.status !== filter) return false;
      if (!term) return true;
      return [row.full_name, row.email, row.phone, row.city].some((value) =>
        String(value).toLowerCase().includes(term)
      );
    });
  }, [rows, filter, search]);

  const selected = rows.find((row) => row.id === selectedId) || null;

  const pinnedCount = useMemo(
    () => rows.filter((row) => row.is_pinned).length,
    [rows]
  );

  const relatedCount = selected
    ? rows.filter((row) => row.id !== selected.id && row.phone === selected.phone).length
    : 0;

  // After a save or email update, merge that row in the list.
  function handleSaved(updated) {
    setRows((current) =>
      current.map((row) =>
        row.id === updated.id
          ? {
            ...row,
            full_name: updated.full_name ?? row.full_name,
            email: updated.email ?? row.email,
            phone: updated.phone ?? row.phone,
            city: updated.city ?? row.city,
            books_quantity: updated.books_quantity ?? row.books_quantity,
            contribution_amount:
              updated.contribution_amount ?? row.contribution_amount,
            message:
              updated.message !== undefined ? updated.message : row.message,
            message_public:
              updated.message_public !== undefined
                ? updated.message_public
                : row.message_public,
            status: updated.status ?? row.status,
            admin_note:
              updated.admin_note !== undefined
                ? updated.admin_note
                : row.admin_note,
            email_status: updated.email_status ?? row.email_status,
            email_sent_at:
              updated.email_sent_at !== undefined
                ? updated.email_sent_at
                : row.email_sent_at,
            email_error:
              updated.email_error !== undefined
                ? updated.email_error
                : row.email_error,
            is_pinned:
              updated.is_pinned !== undefined
                ? updated.is_pinned
                : row.is_pinned,
            pinned_at:
              updated.pinned_at !== undefined
                ? updated.pinned_at
                : row.pinned_at,
          }
          : row
      )
    );
  }

  return (
    <div>
      <h1 className={styles.title}>Sponsorships</h1>
      <p className={styles.intro}>
        Review each submission and its payment screenshot. Payments are verified
        manually, never automatically.
      </p>

      {status === 'loading' && <Loader label="Loading submissions..." />}

      {status === 'error' && (
        <div className={styles.errorBox} role="alert">
          <p>We could not load the submissions.</p>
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
          <div className={styles.toolbar}>
            <div className={styles.tabs} role="tablist" aria-label="Filter by status">
              {FILTERS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={filter === item.key}
                  className={`${styles.tab} ${filter === item.key ? styles.tabActive : ''}`}
                  onClick={() => setFilter(item.key)}
                >
                  {item.label} <span>{counts[item.key]}</span>
                </button>
              ))}
            </div>

            <input
              type="search"
              className={styles.search}
              placeholder="Search name, email, phone or city"
              aria-label="Search submissions"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {rows.length === 0 && (
            <div className="placeholder-box">No sponsorship submissions yet.</div>
          )}

          {rows.length > 0 && visibleRows.length === 0 && (
            <div className="placeholder-box">
              No submissions match this filter or search.
            </div>
          )}

          {visibleRows.length > 0 && (
            <ul className={styles.list}>
              {visibleRows.map((row) => (
                <li key={row.id}>
                  <button
                    type="button"
                    className={`card ${styles.item}`}
                    onClick={() => setSelectedId(row.id)}
                  >
                    <span className={styles.main}>
                      <strong className={styles.name}>{row.full_name}</strong>
                      <span className={styles.sub}>
                        {row.city} &middot; {formatDate(row.created_at)}
                      </span>
                    </span>
                    <span className={styles.figures}>
                      <span>
                        {row.books_quantity} {row.books_quantity === 1 ? 'Gita' : 'Gitas'}
                      </span>
                      <span>{formatMoney(row.contribution_amount)}</span>
                    </span>
                    <span className={styles.badges}>
                      {row.is_pinned && (
                        <span className={styles.pinBadge}>Pinned</span>
                      )}
                      <span className={`${styles.badge} ${styles[row.status]}`}>
                        {row.status}
                      </span>
                      <span
                        className={`${styles.emailBadge} ${styles[`email_${row.email_status || 'not_sent'}`]
                          }`}
                      >
                        {EMAIL_STATUS_LABELS[row.email_status || 'not_sent']}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {selected && (
        <SponsorshipDetail
          key={selected.id}
          item={selected}
          relatedCount={relatedCount}
          pinnedCount={pinnedCount}
          onClose={() => {
            setSelectedId(null);
            if (searchParams.has('review')) {
              const next = new URLSearchParams(searchParams);
              next.delete('review');
              setSearchParams(next, { replace: true });
            }
          }}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}