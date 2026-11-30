import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardCounts } from '../services/adminService.js';
import Loader from '../components/Loader.jsx';
import styles from './AdminDashboard.module.css';

const CARDS = [
  { key: 'total', label: 'Total submissions', tone: 'neutral' },
  { key: 'pending', label: 'Pending review', tone: 'pending' },
  { key: 'verified', label: 'Verified', tone: 'verified' },
  { key: 'rejected', label: 'Rejected', tone: 'rejected' },
];

export default function AdminDashboard() {
  const [counts, setCounts] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');

    getDashboardCounts()
      .then((result) => {
        if (cancelled) return;
        setCounts(result);
        setStatus('ready');
      })
      .catch((error) => {
        console.error('Loading dashboard failed:', error);
        if (!cancelled) setStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return (
    <div>
      <h1 className={styles.title}>Dashboard</h1>
      <p className={styles.intro}>
        Live counts from the database. Payments are verified manually by the team.
      </p>

      {status === 'loading' && <Loader label="Loading numbers..." />}

      {status === 'error' && (
        <div className={styles.error} role="alert">
          <p>We could not load the dashboard numbers.</p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            Try again
          </button>
        </div>
      )}

      {status === 'ready' && counts && (
        <>
          <div className={styles.grid}>
            {CARDS.map((card) => (
              <div
                key={card.key}
                className={`card ${styles.stat} ${styles[card.tone]}`}
              >
                <span className={styles.number}>{counts[card.key]}</span>
                <span className={styles.label}>{card.label}</span>
              </div>
            ))}
          </div>

          <div className={styles.actions}>
            <Link to="/admin/sponsorships" className="btn btn-primary">
              {counts.pending > 0
                ? `Review ${counts.pending} pending`
                : 'View sponsorships'}
            </Link>
            <Link to="/admin/gallery" className="btn btn-outline">
              Manage gallery
            </Link>
          </div>
        </>
      )}
    </div>
  );
}